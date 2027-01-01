'use strict';
{
const $ = i => document.getElementById(i), cv = $('scena'), c = cv.getContext('2d', { alpha: false });
const los = (a, b) => a + Math.random() * (b - a), ogr = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const kasa = v => v >= 1e9 ? (v / 1e9).toLocaleString('pl-PL', { maximumFractionDigits: 2 }) + ' mld' : v >= 1e6 ? (v / 1e6).toLocaleString('pl-PL', { maximumFractionDigits: 2 }) + ' mln' : Math.round(v).toLocaleString('pl-PL');
const waga = k => k < 1 ? Math.round(k * 1000) + ' g' : k.toLocaleString('pl-PL', { maximumFractionDigits: k < 100 ? 1 : 0 }) + ' kg';
const odm = (n, a, b, d) => n === 1 ? a : (n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14)) ? b : d;
// To samo z gotową liczbą u: najpierw najrzadsze, żeby serwer mógł sprawdzić wynik
const losWagaU = (l, u) => { let s = l.reduce((a, q) => a + q[1], 0) * u; for (const q of l) if ((s -= q[1]) <= 0) return q[0]; return l[l.length - 1][0]; };
const losWaga = l => { let s = l.reduce((a, q) => a + q[1], 0) * Math.random(); for (const q of l) if ((s -= q[1]) <= 0) return q[0]; return l[l.length - 1][0]; };
const spokojnie = matchMedia('(prefers-reduced-motion:reduce)').matches;
let KLUCZ = 'splawik-zapis-1', bezZapisu = false; // po zalogowaniu konto ma własny klucz
const SIEC = { nick: null, tytuly: {}, czat: false, inni: new Map(), dymki: new Map(), mn: { cena: 1, xp: 1, szcz: 0, tempo: 1, mut: [] }, poZapisie: null, wyloguj: null, log: [], losy: [], losDo: 0, roz: (Date.now() - performance.now()) / 1000 };
// Wspólny zegar (czas serwera w sekundach) i losowość z numerów: z nich każdy wylicza te same ławice, butelki, monety i cienie ryb
// Sylwester i Nowy Rok: nocą nad każdym łowiskiem strzelają fajerwerki
const sylwester = () => { const d = new Date(zegar() * 1000), q = (d.getMonth() + 1) * 100 + d.getDate(); return q === 1231 || q === 101; };
const zegar = () => performance.now() / 1000 + SIEC.roz;
// Sekundy do północy w sylwestra (na minusie) albo od niej (na plusie); poza tą chwilą null
const nowyRok = () => { const T = zegar() * 1000, d = new Date(T), r = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), q = (T - new Date(r, 0, 1).getTime()) / 1000; return q > -120 && q < 180 ? { q, r } : null; };
const WIEC_MAX = 3, WIEC_CO = 240, WIEC_RYB = 6; // więcierze: ile naraz, co ile sekund wpada ryba, ile się mieści (te same liczby są w kontrola.php)
const ziarno = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// Zalogowany gracz prowadzi dziennik zarobków, a serwer sprawdza nim każdy zapis (serwer/kontrola.php).
// Każde nowe źródło monet, ryb albo doświadczenia musi trafić tu i do kontroli.
// Mapy skarbów: ryba czasem ma przy sobie kawałek mapy. Los, miejsce i nagroda wynikają z numeru losu, więc serwer liczy to samo.
const SKARB = { szansa: .06, min: 8, max: 20 };
const zap = (...a) => { if (SIEC.nick) SIEC.log.push(a); };

// ---------- zapis ----------
const nowy = () => ({ znaczki: [], poczta: { d: 0, m: 0, n: 0, p: null }, glask: [], zguby: [], listy: [], skarb: null, kasa: 0, xp: 0, poz: 1, wedki: [0], wedka: 0, runy: {}, lodzie: [0], lodz: 0, przynety: { robak: 5 }, przyneta: 'robak', siatka: [], atlas: {}, zlecenia: [], x: 1090, kier: 1, tryb: 'lad', wyspa: 0, lodzX: 1240, czas: 9, zlowione: 0, zarobek: 0, dalej: 0, fab: { i: 0, ile: 0 }, muty: {}, osi: {}, wyp: {}, ulep: {}, wladcy: {}, kompani: [], kompan: null, akw: [], akwM: 4, akwT: 0, dzien: '', seriaD: 0, tal: {}, stroje: ['klasyk'], stroj: 'klasyk', bestie: {}, nur: { butla: 0, pletwy: 0, lampa: 0, rekord: 0, ile: 0 }, relikty: [], med: PUCHARY.map(() => 0), danie: null, dania: 0, fala: 0, bonus: false, dzwiek: true, muzyka: true, samouczek: 0, prez: [], but: [], szum: true, tik: true, glos: { szum: 100, muzyka: 100, dzwiek: 100, tik: 100 }, perkiX: 0, nast: [], mapy: [], ukryj: false, efInni: true, bezHandlu: false, kiedy: 0, trop: { d: 0, m: 0, c: 0, n: 0 }, wiec: [] });
// Odczyt nie ufa danym: bierze tylko znane pola o poprawnych wartościach.
function oczysc(d) {
  const s = nowy(); if (!d || typeof d !== 'object') return s;
  const L = (v, a, b, z) => Number.isFinite(v) ? ogr(v, a, b) : z, C = (v, a, b, z) => Math.floor(L(v, a, b, z));
  s.kasa = L(d.kasa, 0, 1e12, 0); s.xp = L(d.xp, 0, 1e12, 0); s.poz = C(d.poz, 1, 999, 1);
  const lista = (v, n) => [...new Set([0, ...(Array.isArray(v) ? v : [])])].filter(i => Number.isInteger(i) && i >= 0 && i < n);
  s.wedki = lista(d.wedki, WEDKI.length).filter(i => !WYCOFANE[i]); s.lodzie = lista(d.lodzie, LODZIE.length);
  s.wedka = s.wedki.includes(d.wedka) ? d.wedka : 0; s.lodz = s.lodzie.includes(d.lodz) ? d.lodz : 0;
  for (const i of s.wedki) if (d.runy && Object.hasOwn(RUNY, d.runy[i])) s.runy[i] = d.runy[i];
  s.przynety = {}; for (const k in PRZYNETY) { const n = C(d.przynety?.[k], 0, 1e6, 0); if (n) s.przynety[k] = n; }
  s.przyneta = s.przynety[d.przyneta] ? d.przyneta : null;
  if (Array.isArray(d.siatka)) s.siatka = d.siatka.filter(r => r && Object.hasOwn(RYBA, r.f) && r.w > 0 && r.v >= 0 && Number.isFinite(r.w + r.v)).map(r => ({ f: r.f, w: r.w, v: Math.round(r.v), m: Object.hasOwn(MUTACJE, r.m) ? r.m : null, o: !!r.o, z: !!r.z }));
  for (const r of RYBY) { const a = d.atlas?.[r.id]; if (a && a.n > 0) s.atlas[r.id] = { n: C(a.n, 1, 1e9, 1), w: L(a.w, 0, 1e6, r.kg[0]) }; }
  if (Array.isArray(d.zlecenia)) s.zlecenia = d.zlecenia.filter(q => q && ['ryba', 'strefa', 'rzad', 'kg', 'styl', 'czysto', 'noc'].includes(q.t) && (q.t !== 'styl' || Object.hasOwn(STYLE, q.s)) && STREFY[q.z] && q.cel > 0 && q.ile >= 0 && q.nag > 0 && (q.t !== 'ryba' || Object.hasOwn(RYBA, q.f)) && (q.t !== 'rzad' || RZADKOSCI[q.r])).slice(0, 3).map(q => ({ t: q.t, z: q.z, f: q.f, r: q.r, s: q.s, cel: +q.cel, ile: +q.ile, nag: +q.nag }));
  s.tryb = d.tryb === 'lodz' ? 'lodz' : 'lad'; s.wyspa = C(d.wyspa, 0, WYSPY.length - 1, 0); s.kier = d.kier === -1 ? -1 : 1;
  s.lodzX = L(d.lodzX, 1240, 200000, 1240); if (s.lodzX > KONIEC - 100 && !STREFY.some((q, i) => i >= TAJNE && s.lodzX > q.od && s.lodzX < q.do)) s.lodzX = 1240; const [a, b] = zakres(s.wyspa); s.x = s.tryb === 'lad' ? L(d.x, a, b, b) : s.lodzX;
  if (s.tryb === 'lad' && !konce(s.wyspa).some(p => Math.abs(p - s.lodzX) < 90)) s.lodzX = WYSPY[s.wyspa].p1 + 60;
  s.czas = L(d.czas, 0, 24, 9) % 24; for (const k of ['zlowione', 'zarobek']) s[k] = L(d[k], 0, 1e12, 0);
  s.dalej = C(d.dalej, 0, TAJNE - 1, 0); s.fab = { i: C(d.fab?.i, 0, FABULA.length, 0), ile: C(d.fab?.ile, 0, 1e9, 0) };
  for (const i of s.wedki) { const n = C(d.ulep?.[i], 0, 10, 0); if (n) s.ulep[i] = n; }
  WLADCY.forEach((w, i) => { const n = C(d.wladcy?.[i], 0, 1e6, 0); if (n) s.wladcy[i] = n; });
  if (Array.isArray(d.kompani)) s.kompani = Object.keys(KOMPANI).filter(k => d.kompani.includes(k)); s.kompan = s.kompani.includes(d.kompan) ? d.kompan : null;
  for (const b of BESTIE) { const n = C(d.bestie?.[b.id], 0, 1e6, 0); if (n) s.bestie[b.id] = n; }
  for (const w of WYPRAWY) { const q = d.wyp?.[w.id]; if (q) s.wyp[w.id] = { k: C(q.k, 0, w.kroki.length, 0), ile: C(q.ile, 0, 1e9, 0) }; }
  { const q = d.poczta || {}, l = v => Number.isSafeInteger(v) && v >= 0 ? v : 0, p = q.p; s.poczta = { d: l(q.d), m: l(q.m) & 511, n: Math.min(l(q.n), 1e6), p: p && Number.isSafeInteger(p.d) && WYSPY[p.i] && WYSPY[p.c] && p.i < TAJNE && p.c < TAJNE && Number.isFinite(p.t) ? { d: p.d, i: p.i, c: p.c, t: p.t } : null }; }
  s.znaczki = Array.isArray(d.znaczki) ? ZNACZKI.map((q, i) => i).filter(i => d.znaczki.includes(i)) : [];
  s.glask = Array.isArray(d.glask) ? Object.keys(ALBUM_ZW).filter(k => d.glask.includes(k)) : []; s.zguby = Array.isArray(d.zguby) ? ZGUBY.map((q, i) => i).filter(i => d.zguby.includes(i)) : []; s.listy = Array.isArray(d.listy) ? LISTY.map((q, i) => i).filter(i => d.listy.includes(i)) : []; s.skarb = d.skarb && Number.isSafeInteger(d.skarb.nr) && d.skarb.nr > 0 && STREFY[d.skarb.z] ? { nr: d.skarb.nr, z: d.skarb.z } : null; if (Array.isArray(d.prez)) s.prez = d.prez.filter(Number.isInteger).slice(-400); s.but = Array.isArray(d.but) ? d.but.filter(Number.isSafeInteger).slice(0, 12) : []; s.perkiX = C(d.perkiX, 0, 99999, 0); s.ukryj = d.ukryj === true; s.efInni = d.efInni !== false; s.bezHandlu = d.bezHandlu === true; s.kiedy = L(d.kiedy, 0, 1e15, 0); s.wiec = Array.isArray(d.wiec) ? d.wiec.filter(q => q && Number.isSafeInteger(q.nr) && q.nr > 0 && Number.isFinite(q.x) && ma(PRZYNETY, q.p)).slice(0, WIEC_MAX).map(q => ({ nr: q.nr, x: Math.round(q.x), p: q.p })) : []; s.trop = { d: C(d.trop?.d, 0, 1e6, 0), m: C(d.trop?.m, 0, 7, 0), c: C(d.trop?.c, 0, 1e6, 0), n: C(d.trop?.n, 0, 1e6, 0) };
  if (Array.isArray(d.mapy)) s.mapy = STREFY.map((q, i) => i).filter(i => i >= TAJNE && d.mapy.includes(i));
  if (Array.isArray(d.nast)) s.nast = d.nast.filter(q => q && RYBY.some(r => r.id === q.f)).slice(0, 200).map(q => ({ f: q.f, m: Object.hasOwn(MUTACJE, q.m) ? q.m : null, o: q.o === true }));
  { let wolne = s.poz - 1 + s.perkiX + pktWyp(s); for (const k in TALENTY) { const n = Math.min(wolne, C(d.tal?.[k], 0, talMax(s), 0)); if (n) { s.tal[k] = n; wolne -= n; } } }
  s.stroje = Object.keys(STROJE).filter(k => k === 'klasyk' || (Array.isArray(d.stroje) && d.stroje.includes(k))); s.stroj = s.stroje.includes(d.stroj) ? d.stroj : 'klasyk';
  s.akwM = C(d.akwM, 4, 12, 4); if (Array.isArray(d.akw)) s.akw = d.akw.filter(q => q && Object.hasOwn(RYBA, q.f) && q.w > 0 && q.v >= 0 && Number.isFinite(q.w + q.v)).slice(0, s.akwM).map(q => ({ f: q.f, w: q.w, v: Math.round(q.v), m: Object.hasOwn(MUTACJE, q.m) ? q.m : null, o: !!q.o, z: false }));
  s.akwT = L(d.akwT, 0, Date.now(), Date.now()); s.dzien = typeof d.dzien === 'string' ? d.dzien.slice(0, 10) : ''; s.seriaD = C(d.seriaD, 0, 9999, 0);
  if (d.danie && Object.hasOwn(DANIA, d.danie.id)) { const n = L(d.danie.t, 0, DANIA[d.danie.id].czas * 2.5, 0); if (n) s.danie = { id: d.danie.id, t: n }; } s.dania = C(d.dania, 0, 1e9, 0); s.fala = C(d.fala, 0, 999, 0);
  for (const k in SPRZET_NUR) s.nur[k] = C(d.nur?.[k], 0, NUR_MAX, 0); s.nur.rekord = L(d.nur?.rekord, 0, 1e12, 0); s.nur.ile = C(d.nur?.ile, 0, 1e9, 0);
  if (Array.isArray(d.relikty)) s.relikty = RELIKTY.map((q, i) => i).filter(i => d.relikty.includes(i)); s.med = PUCHARY.map((q, i) => C(d.med?.[i], 0, 1e6, 0));
  for (const k in MUTACJE) { const n = C(d.muty?.[k], 0, 1e9, 0) || (d.muty ? 0 : s.siatka.filter(q => q.m === k).length); if (n) s.muty[k] = n; }
  for (const o of OSIAGNIECIA) { const n = C(d.osi?.[o[0]], 0, o[2].length, 0); if (n) s.osi[o[0]] = n; }
  s.samouczek = C(d.samouczek, 0, 9, 0); s.bonus = d.bonus === true; s.dzwiek = d.dzwiek !== false; s.muzyka = d.muzyka !== false; s.szum = (d.szum ?? d.dzwiek) !== false; s.tik = (d.tik ?? d.dzwiek) !== false; for (const k in s.glos) s.glos[k] = C(d.glos?.[k], 0, 100, 100);
  return s;
}
// Questy na perki: podnoszą limit punktów i dają punkty
const ukonczona = (id, s = S) => { const w = WYPRAWY.find(q => q.id === id), q = s.wyp[id]; return !!q && q.k >= w.kroki.length; };
const talMax = (s = S) => WYPRAWY.reduce((a, w) => w.perk && ukonczona(w.id, s) ? Math.max(a, w.perk) : a, TAL_MAX);
const pktWyp = (s = S) => WYPRAWY.reduce((a, w) => a + (w.pkt && ukonczona(w.id, s) ? w.pkt : 0), 0);
const zakres = i => [WYSPY[i].p0 ?? -520, WYSPY[i].p1];
const konce = i => [WYSPY[i].p0 === null ? null : WYSPY[i].p0 - 60, WYSPY[i].p1 + 60].filter(v => v !== null);
let S = nowy(), brudny = 0;
function zapisz() { brudny = 0; if (bezZapisu) return; S.kiedy = Date.now(); if (SIEC.poZapisie) SIEC.poZapisie(); if (SIEC.nick) return; /* konto żyje na serwerze, a zapis na dysk przeglądarki potrafi zatrzymać grę */ try { localStorage.setItem(KLUCZ, JSON.stringify(S)); } catch { /* tryb prywatny: gra działa bez zapisu */ } }

// ---------- dźwięk ----------
let A = null, szum = null, szyna = null, wyEf = null, wyTik = null;
// Rodzaje dźwięku: pole zapisu z włącznikiem, nazwa, opis. Głośność 0-100 jest w S.glos
const DZWIEKI = { szum: ['Szum', 'woda, deszcz i burza w tle'], muzyka: ['Muzyka', 'melodia w tle i przy walce'], dzwiek: ['Efekty', 'plusk, branie, monety, pokazy wędek'], tik: ['Tykanie', 'gdy ryba jest w polu holu'] };
const glosnosc = k => S[k] ? Math.pow(S.glos[k] / 100, 2) : 0;
const ustawSzum = () => { szum.gain.value = glosnosc('szum') * (pogoda === 'burza' ? .5 : pogoda === 'deszcz' ? .35 : pogoda === 'wiatr' ? .27 + .13 * Math.sin(t * .7) + .06 * Math.sin(t * 1.9) : .13); };
// Ciche dźwięki pogody: dzwonki w świecącym przypływie i niski pomruk w zaćmieniu, na głośności szumu
let nastTlo = 0;
function tloPogody() {
  if (!A || !gra || t < nastTlo) return; const g = glosnosc('szum'); if (!g) return;
  if (pogoda === 'przyplyw') { nastTlo = t + los(.9, 2.4); const f = [523, 587, 698, 784, 880, 1047][Math.floor(los(0, 6))]; ton(f, 1.6, .035 * g, 'sine', 0, f, A.destination); ton(f * 2, 1.1, .012 * g, 'sine', .06, f * 2, A.destination); }
  else if (pogoda === 'banki') { nastTlo = t + los(.7, 2); const f = los(420, 760); ton(f, .09, .03 * g, 'sine', 0, f * 1.9, A.destination); }
  else if (pogoda === 'upal') { nastTlo = t + los(1.6, 3.4); for (let i = 0; i < 7; i++) ton(3900 + los(-90, 90), .035, .01 * g, 'triangle', i * .06, 3700, A.destination); }
  else if (pogoda === 'zacmienie') { nastTlo = t + los(3.5, 6); ton(73, 4.2, .07 * g, 'sine', 0, 69, A.destination); ton(110, 3.6, .03 * g, 'triangle', .3, 104, A.destination); }
}
function ustawGlos() { if (!A) return; ustawSzum(); const T = A.currentTime; for (const [w, k] of [[szyna, 'muzyka'], [wyEf, 'dzwiek'], [wyTik, 'tik']]) w.gain.setTargetAtTime(glosnosc(k), T, .02); }
function audio() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  try {
    A = new (window.AudioContext || window.webkitAudioContext)();
    const b = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), d = b.getChannelData(0); let q = 0;
    for (let i = 0; i < d.length; i++) d[i] = q = q * .97 + (Math.random() * 2 - 1) * .03;
    const n = A.createBufferSource(); n.buffer = b; n.loop = true; szum = A.createGain(); szum.gain.value = 0; n.connect(szum).connect(A.destination); n.start();
    wyEf = A.createGain(); wyEf.connect(A.destination); wyTik = A.createGain(); wyTik.connect(A.destination);
    szyna = A.createGain(); szyna.connect(A.destination); const ech = A.createConvolver(), mok = A.createGain(), ib = A.createBuffer(1, A.sampleRate * 2.4, A.sampleRate), id = ib.getChannelData(0);
    for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / id.length, 3); ech.buffer = ib; mok.gain.value = .45; szyna.connect(ech).connect(mok).connect(A.destination); ustawGlos();
  } catch { A = null; }
}
function ton(f, dl = .15, gl = .1, typ = 'sine', op = 0, f2 = f, wy = wyEf) {
  if (!A) return; const t = A.currentTime + op, o = A.createOscillator(), g = A.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dl);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gl, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dl);
  o.connect(g).connect(wy); o.start(t); o.stop(t + dl + .05);
}
const graj = { plusk: () => { ton(420, .18, .12, 'sine', 0, 90); ton(800, .1, .05, 'sine', .06, 200); }, rzut: () => ton(260, .25, .06, 'triangle', 0, 900), skub: () => ton(520, .07, .06),
  branie: () => { ton(880, .1, .14, 'triangle'); ton(1175, .18, .14, 'triangle', .1); }, tik: () => ton(1500, .025, .018, 'square', 0, 1500, wyTik), kasa: () => { ton(988, .08, .08, 'triangle'); ton(1319, .22, .08, 'triangle', .08); },
  zle: () => { ton(300, .18, .1, 'triangle', 0, 200); ton(210, .3, .1, 'triangle', .16, 120); }, klik: () => ton(600, .05, .05, 'triangle'),
  zdobycz: r => [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + Math.min(3, r)).forEach((f, i) => ton(f, .35, .1, 'triangle', i * .09)) };
const dz = (n, a) => { if (n === 'tik' ? S.tik : S.dzwiek) graj[n](a); };
// Muzyka układa się sama: akordy w półtonach, losowa melodia, inna dla dnia, nocy, tajnych miejsc i walki
const NASTROJE = {
  dzien: { T: .27, a: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], g: .5 },
  noc:   { T: .34, a: [[0, 3, 7, 10], [8, 12, 15, 19], [5, 8, 12, 15], [3, 7, 10, 14]], g: .38 },
  cisza: { T: .42, a: [[0, 7, 11, 16], [5, 12, 16, 19], [9, 12, 16, 19], [4, 7, 11, 14]], g: .32 },
  // Tajne mapy: br to brzmienie melodii, ech opóźnia jej powtórkę (w krokach), wys przesuwa ją o półtony
  pozytywka: { T: .23, a: [[0, 4, 9, 14], [-3, 4, 7, 12], [2, 6, 9, 16], [-5, 2, 7, 11]], g: .62, br: 'sine', ech: 2, wys: 12 },
  mrok:      { T: .46, a: [[0, 3, 8, 14], [-2, 3, 5, 10], [1, 5, 8, 15], [-4, 0, 3, 11]], g: .24, br: 'triangle', ech: 5, wys: -12 },
  przygoda:  { T: .2, a: [[0, 5, 7, 12], [3, 7, 10, 15], [-2, 5, 10, 14], [5, 9, 12, 17]], g: .55, br: 'triangle', ech: 3, wys: 0 },
  sen:       { T: .38, a: [[0, 6, 7, 11], [2, 6, 9, 13], [-1, 4, 8, 11], [4, 6, 11, 14]], g: .4, br: 'sine', ech: 6, wys: 12 },
  walka: { T: .15, a: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [-2, 2, 5, 10]], g: .7 },
};
// Nastrój każdej tajnej mapy po kolei; nowa mapa bez wpisu gra ciszę
const NASTROJ_MAPY = ['cisza', 'sen', 'mrok', 'cisza', 'pozytywka', 'mrok', 'cisza', 'pozytywka', 'przygoda', 'sen', 'przygoda', 'pozytywka', 'mrok', 'cisza', 'sen', 'mrok', 'przygoda', 'mrok', 'pozytywka', 'pozytywka', 'sen', 'przygoda', 'pozytywka', 'przygoda'];
let nastNuta = 0, krokM = 0, ostNuta = 4;
function muzyka(t) {
  if (!A) return; ustawSzum();
  if (!S.muzyka || t < nastNuta) return; if (t - nastNuta > 1) nastNuta = t;
  const z = strefa(S.x), m = NASTROJE[(R.boss && R.st === 'hol') || trwaWyd('ksiezyc') ? 'walka' : R.st === 'nurek' ? 'cisza' : z >= TAJNE ? NASTROJ_MAPY[z - TAJNE] || 'cisza' : noc() > .5 ? 'noc' : 'dzien'], ak = m.a[Math.floor(krokM / 16) % 4], i = krokM % 16, f = q => 196 * Math.pow(2, (z * 5 % 12 - 5 + q) / 12);
  const walka = m === NASTROJE.walka;
  if (i === 0) ak.forEach((q, j) => ton(f(q), m.T * 17, .013, 'triangle', j * .03, undefined, szyna));
  if (i === 0 || i === 8 || (walka ? i % 2 === 0 : i === 11 && Math.random() < .4)) ton(f(ak[i === 11 ? 2 : 0]) / 4, walka ? .22 : m.T * 6, walka ? .11 : .06, walka ? 'triangle' : 'sine', 0, undefined, szyna);
  if (walka && i % 4 === 0) ton(130, .13, .13, 'sine', 0, 42, szyna);
  if (Math.random() < (i % 2 ? m.g * .4 : m.g)) { ostNuta = ogr(ostNuta + Math.floor(los(-2, 3)), 0, 7); let q = f(ak[ostNuta % 4] + (ostNuta > 3 ? 24 : 12) + (m.wys || 0)); while (q > 2100) q /= 2; ton(q, 1.1, m.wys > 0 ? .02 : .026, m.br || 'triangle', 0, undefined, szyna); ton(q, .8, .009, 'sine', m.T * (m.ech || 3), undefined, szyna); }
  krokM++; nastNuta += m.T;
}

// ---------- świat ----------
let W = 0, H = 0, D = 1, Z = 1, t = 0, gra = false, panel = null;
let pogoda = 'slonce', nastPog = 100, lawica = null, ostLaw = 0, butelka = null, blysk = 0, ostGrzmot = 0;
let malMs = 0; // najdłuższe malowanie okna od ostatniej klatki
let kam = 1090, mgla = 0, ciemno = 0, biel = 0, vx = 0, ostStrefa = -1;
const klaw = {}, czastki = [], cienie = [];
let R = { st: 'spokoj' }; // stan łowienia
const strefa = x => { const i = STREFY.findIndex(s => x < s.do); return i < 0 ? STREFY.length - 1 : i; };
const morze = x => { const i = strefa(x); return i < TAJNE ? [1240, KONIEC - 100] : [STREFY[i].od + 150, STREFY[i].do - 150]; };
const bon = k => (STREFY[strefa(S.x)].bon || {})[k] || 0;
const godz = () => STREFY[strefa(S.x)].godz ?? S.czas;
const flora = i => STREFY[i].fl ?? i;
const nocGry = () => { const h = godz(); return h < 5 || h > 21 ? 1 : h < 7 ? (7 - h) / 2 : h > 19 ? (h - 19) / 2 : 0; };
const noc = () => { const w = nowyRok(); return w ? Math.max(nocGry(), Math.min(1, (w.q + 120) / 20, (180 - w.q) / 20)) : nocGry(); }; // o północy w sylwestra jest noc
const spelnia = w => !w || (w === 'noc' ? noc() > .5 : w === 'dzien' ? noc() <= .5 : w === 'deszcz' ? pogoda === 'deszcz' || pogoda === 'burza' : pogoda === w);
const naLadzie = x => WYSPY.some(w => x > w.x0 - 45 && x < w.x1 + 45);
function dno(x) { const i = strefa(x), s = STREFY[i]; let g = s.dno; const n = STREFY[i + 1], p = STREFY[i - 1]; if (n && i < TAJNE - 1 && x > s.do - 500) g = lerp(g, (g + n.dno) / 2, (x - s.do + 500) / 500); if (p && i < TAJNE && x < s.od + 500) g = lerp((g + p.dno) / 2, g, (x - s.od) / 500); return g + Math.sin(x * .004) * 28 + Math.sin(x * .013) * 12; }
function grunt(x, w = WYSPY[S.wyspa]) { if (x < w.x0 || x > w.x1) return -34; return -34 - 18 * Math.min(1, Math.min(x - w.x0, w.x1 - x) / 90); }
const fala = x => Math.sin(x * .021 + t * 1.5) * 2.6 + Math.sin(x * .009 - t) * 3 * (pogoda === 'burza' ? 2.6 : pogoda === 'wiatr' ? 1.8 : 1);
const pas = id => { let v = 0; for (const p of WEDKI[S.wedka].pas || []) if (p[0] === id) v = p[1]; const k = S.kompan && KOMPANI[S.kompan].p; if (k && k[0] === id) v += k[1]; return v; };
const ulep = i => S.ulep[i] || 0;
const tal = k => S.tal[k] || 0;
const punkty = () => S.poz - 1 + S.perkiX + pktWyp() - Object.values(S.tal).reduce((a, n) => a + n, 0);
const akwWart = q => Math.min(q.v, RYBA[q.f]?.bestia ? BESTIA_AKW : AKW_MAX);
const akwGodz = () => S.akw.reduce((a, q) => a + akwWart(q), 0) * .3 * (1 + tal('akwarysta') * .12);
const cenaUlep = i => zaokr(Math.max(150, (WEDKI[i].cena ?? 900 * Math.pow(WEDKI[i].szcz + 1, 5)) * .12) * Math.pow(1.45, ulep(i)));
const zysk = () => Math.floor(akwGodz() / 60 * ogr((Date.now() - S.akwT) / 6e4, 0, 480));
const opisPas = w => (w.pas || []).map(([k, v]) => `<small><b>${PASYWY[k][0]}</b>: ${PASYWY[k][1](String(v).replace('.', ','))}</small>`).join('');
let passa = 0, licznik = 0, echo = false;
const moc = () => { const w = WEDKI[S.wedka], r = RUNY[S.runy[S.wedka]] || {}, u = ulep(S.wedka); return { szcz: w.szcz + u * (.05 + w.szcz * .025) + (r.szcz || 0) + (S.poz - 1) * .01 + tal('fart') * .12 + ef('szcz') + falaB('szcz'), tempo: w.tempo * (r.tempo || 1) * (1 + ef('tempo')), kontr: w.kontr + u * .002 + (r.kontr || 0) + tal('chwyt') * .006 + ef('kontr'), spok: Math.min(.8, w.spok + u * .01 + (r.spok || 0) + tal('spokoj') * .025 + ef('spok')), kg: w.kg * (1 + u * .15) * (r.kg || 1) * (1 + tal('krzepa') * .15) * (1 + ef('kg')), mut: (r.mut || 1) * (pas('mut') || 1) * (1 + tal('odmiana') * .08) * (1 + ef('mut')), cena: (r.cena || 1) + (pas('cena') + tal('handel') * 4 + S.relikty.length * 3) / 100 + (POGODY[pogoda].cena || 1) - 1 + (bon('cena') || 1) - 1 + ef('cena') + falaB('cena') }; };
const przyneta = () => S.przyneta && S.przynety[S.przyneta] > 0 ? PRZYNETY[S.przyneta] : null;

function toast(s, k = '', ms = 3200) { // powtórzony komunikat odświeża stary, a przed końcem łagodnie znika
  const T = $('toasty'); let e = [...T.children].find(q => q.napis === s && q.rodzaj === k); if (e) { clearTimeout(e.zegar); clearTimeout(e.koniec); e.classList.remove('znika'); }
  else { e = document.createElement('div'); e.napis = s; e.rodzaj = k; e.textContent = s; e.className = k; } T.append(e);
  const l = [...T.children].filter(q => !q.classList.contains('admin')); while (l.length > 3) l.shift().remove();
  e.zegar = setTimeout(() => e.classList.add('znika'), Math.max(0, ms - 350)); e.koniec = setTimeout(() => e.remove(), ms); return e;
}
function bryzg(x, y, n, k = '#e9fbf6', v = 1) { if (spokojnie) n = Math.min(n, 4); for (let i = 0; i < n; i++) czastki.push({ x, y, vx: los(-70, 70) * v, vy: los(-190, -50) * v, z: los(.4, .9), k, r: los(1.5, 4) }); }

// ---------- łowienie ----------
function pozGracza() { return S.tryb === 'lodz' ? { x: S.x, y: fala(S.x) - 9 } : { x: S.x, y: grunt(S.x) }; }
function katWedki() {
  let a = -.95, u = 6;
  if (R.st === 'laduj') { a = -1.2 - R.sila * 1.1; u = -4; } else if (R.st === 'lot') { a = -.45; u = 3; } else if (R.st === 'czeka') { a = -.5; u = 5 + (R.skub > 0 ? 6 : 0); }
  else if (R.st === 'branie') { a = -.5; u = 19 + Math.sin(t * 40) * 4; } else if (R.st === 'hol') { a = -.95 + Math.sin(t * 5) * .06; u = 24 + Math.sin(t * 22) * 4; }
  return { kat: a, ugiecie: u, i: S.wedka };
}
function czubek() { const p = pozGracza(), w = katWedki(), C = Math.cos(w.kat), s = Math.sin(w.kat); return { x: p.x + S.kier * (9 + C * 66 - s * w.ugiecie), y: p.y - 24 + s * 66 + C * w.ugiecie }; }

function wcisnij() {
  if (!gra || panel) return;
  if (R.st === 'nurek') zryw();
  else if (R.st === 'spokoj') { if (R.blok > t) return; R = { st: 'laduj', sila: 0, f: 0 }; if (!przyneta()) S.przyneta = null; }
  else if (R.st === 'czeka') { if (R.skub > 0) toast('Za wcześnie! To było tylko skubnięcie.', 'zle'); zwin(); }
  else if (R.st === 'branie') zatnij();
  else if (R.st === 'hol') { R.trzyma = true; kontra(); }
}
function pusc() {
  if (R.st === 'laduj') {
    const ide = R.sila > .92, p = czubek(), tu = strefa(S.x); let cel = S.x + S.kier * (120 + R.sila * 330);
    // Spławik nie przeleci na łowisko, którego gracz jeszcze nie odkrył
    const tam = strefa(cel); if (tam !== tu && (tam < TAJNE ? tam > S.dalej : !otwarte(tam))) cel = ogr(cel, STREFY[tu].od + 5, STREFY[tu].do - 5);
    R = { st: 'lot', f: 0, od: p, cel, ide }; dz('rzut'); if (ide) toast('Rzut idealny! Więcej szczęścia.', 'dobrze');
  } else if (R.st === 'hol') R.trzyma = false;
}
function zwin() { R = { st: 'spokoj', blok: t + .25 }; }
function wyladuj() {
  const x = R.cel, ide = R.ide;
  if (naLadzie(x) || x > morze(S.x)[1] + 100) { zwin(); toast(x > morze(S.x)[1] + 100 ? 'Dalej jest już koniec mapy.' : 'Spławik spadł na ląd. Rzuć w stronę wody.', 'zle'); return; }
  bryzg(x, 0, 14); dz('plusk'); R = { st: 'czeka', x, ide, skub: 0 }; planuj();
  if (wLawicy(x)) toast('Trafiony środek ławicy!', 'dobrze');
}
const wLawicy = x => lawica && Math.abs(lawica.x - x) < 120;
// ---------- Wielkie Łowy: bestia pojawia się na innym łowisku i trzeba do niej popłynąć ----------
const LOWY_T = 360, mmss = v => Math.floor(Math.ceil(v) / 60) + ':' + String(Math.ceil(v) % 60).padStart(2, '0');
let lowy = null, nastLowy = 120, ostBestia = '';
// Miejsce na łowisku wyliczone z numeru eventu: u każdego gracza wychodzi to samo
function miejsceW(z, nr, m) { const a = z < TAJNE ? Math.max(STREFY[z].od, 1240) + 260 : STREFY[z].od + 170, b = z < TAJNE ? Math.min(STREFY[z].do, KONIEC) - 320 : STREFY[z].do - 170; for (let i = 0; i < 200; i++) { const q = Math.round(lerp(a, b, losZ(nr % 9973 + 1, i))); if (!naLadzie(q - m) && !naLadzie(q + m)) return q; } return 0; }
const ogloszone = new Set();
function zacznijLowy(id, gdzie, nr) {
  const l = BESTIE.filter(b => b.od <= Math.max(1, S.dalej) && b.id !== ostBestia), b = id ? BESTIE.find(q => q.id === id) : l[Math.floor(Math.random() * l.length)]; if (!b) return null;
  const tu = strefa(S.x), z = gdzie ?? losWaga(STREFY.slice(0, Math.min(TAJNE - 1, S.dalej) + 1).map((s, i) => [i, i === tu ? 0 : 1 + i]).filter(q => q[1])); const x = miejsceW(z, nr || 1 + Math.floor(Math.random() * 9000), 220); if (!x) return null;
  lowy = { b, z, x, t: LOWY_T }; ostBestia = b.id; if (nr) { if (ogloszone.has(nr)) return lowy; ogloszone.add(nr); } wstrzas(.7); if (S.dzwiek) { ton(55, 1.8, .22, 'sawtooth', 0, 38); ton(82, 1.4, .14, 'sawtooth', .5, 46); } toast('Wielkie Łowy! ' + b.n + ' pojawia się na łowisku ' + STREFY[z].n + '. Płyń tam!', 'zle'); return lowy;
}
function lowyKrok(dt) {
  if (lowy) { if (!R.boss && R.wl === undefined && (lowy.t -= dt) <= 0) { toast(lowy.b.n + ' wraca w głębiny.'); lowy = null; nastLowy = los(180, 330); } }
  else if (!SIEC.nick && gra && S.dalej > 0 && S.zlowione > 9 && !tur && R.st !== 'hol' && (nastLowy -= dt) <= 0) { if (!zacznijLowy()) nastLowy = 30; }
}
let wladca = null, nastWl = 110, trzes = 0, komX = 0;
const wstrzas = v => { if (!spokojnie) trzes = Math.max(trzes, v); };
// limit: ile postępu na sekundę wejdzie najwyżej, żeby pasywy nie kończyły walki od razu
// bierze: szansa, że zamiast zwykłej ryby weźmie bestia albo władca. sila: jak mocno walczy, hol: jak szybko rośnie postęp
// Szczęście trochę pomaga: +700 daje ok. 12%, a więcej niż 15% nie będzie nigdy
const szansaBestii = szcz => BESTIA.bierze + .05 * Math.max(0, szcz) / (Math.max(0, szcz) + 10);
const BESTIA = { bierze: .1, sila: .88, spok: .4, hol: 2.1, limit: .09, start: .3, faza: 1.18, pokaz: .3 };
// Władca: im dalsze łowisko, tym mocniejszy
const WLADCA = { bierze: .1, sila: .54, zaLowisko: .055, spok: .45, hol: 2.1, limit: .12, start: .35, faza: 1.16, pokaz: .4 };
function planuj() {
  const p = przyneta(), m = moc(), tempo = m.tempo * (p ? p.tempo : .85) * POGODY[pogoda].tempo * (bon('tempo') || 1) * (wLawicy(R.x) ? 1.6 : 1) * SIEC.mn.tempo;
  // Obok wielkiego cienia biorą zwykłe ryby, a czasem on sam
  R.wl = undefined; const wielki = (wl, ile) => { if (Math.random() < ile) R.wl = wl; };
  if (wladca && Math.abs(wladca.x - R.x) < 150) wielki(wladca.z, WLADCA.bierze);
  if (R.wl === undefined && lowy && Math.abs(lowy.x - R.x) < 190) wielki('bestia', szansaBestii(szczescie(R.x, R.ide)));
  R.st = 'czeka'; R.f = 0; R.ile = Math.max(1.3, los(5, 11) / tempo); R.nast = R.ile * los(.3, .6);
}
function szczescie(x, ide) { const p = przyneta(); return moc().szcz + (p ? p.szcz : 0) + POGODY[pogoda].szcz + (ide ? .3 : 0) + (wLawicy(x) ? .5 : 0) + (noc() > .5 ? pas('noc') : pas('dzien')) + (pogoda === 'deszcz' || pogoda === 'burza' ? pas('sztorm') : 0) + pas('seria') * Math.min(10, passa) + bon('szcz') + (echo ? pas('echo') : 0) + SIEC.mn.szcz; }
function losujRybe(x, szcz, u = Math.random(), max = 9) { return losWagaU(RYBY.filter(r => r.z === strefa(x) && r.r <= max && spelnia(r.w)).sort((a, b) => b.r - a.r).map(r => [r, RZADKOSCI[r.r].waga * Math.pow(1 + szcz, r.r * .55)]), u); }
function walka() {
  const b = R.wl === 'bestia'; if (b && !lowy) { toast('Bestia zdążyła odpłynąć.', 'zle'); zwin(); return; } const f = b ? lowy.b : WLADCY[R.wl], m = moc(), tw = b ? BESTIA : WLADCA, serw = b ? lowy.serw : wladca?.serw, z = b ? lowy.z : f.z; if (!b) { wladca = null; nastWl = los(150, 230); }
  R = { serw, tw, z, st: 'hol', x: R.x, f, boss: true, faza: 1, w: 1, ciezka: false, ps: tw.start, dz: 3, mr: 5, lod: 0, czysto: true, pole: .5, v: 0, szer: .225 + m.kontr * .8, ryba: .5, cel: .5, zmiana: .8, tr: (tw.sila + (tw.zaLowisko || 0) * Math.min(8, SILA[z])) * (1 - m.spok * tw.spok) * (1 - tal('pogromca') * .015), trzyma: false, tik: 0, czas: 0 };
  if (SIEC.nick && serw) R.zaczep = SIEC.zaczep(serw);
  dz('branie'); wstrzas(1); bryzg(R.x, 0, 40, '#e9fbf6', 1.6); toast((b ? 'Wielkie Łowy: ' : 'Władca łowiska: ') + f.n + '!', 'zle');
}
// Złowić może pierwsza osoba i każdy, kto już wtedy holował: pilnuje tego serwer
function wygrana() {
  const r = R; if (!SIEC.nick || !r.serw) { pokonaj(); return; } r.czekaS = true;
  Promise.resolve(r.zaczep).then(() => SIEC.upoluj(r.serw)).then(o => { if (o.moje) { R = r; pokonaj(o); } else if (R === r) { toast(o.kto ? o.kto + ' wyławia tę sztukę tuż przed tobą. Następnym razem!' : o.siec ? 'Serwer nie odpowiada. ' + r.f.n + ' uciekł.' : r.f.n + ' zdążył odpłynąć.', 'zle', 5000); zwin(); } });
}
// los: mutacja i rozmiar bestii. Zalogowanym daje je serwer.
function pokonaj(los1) {
  const f = R.f, b = !!f.bestia, z = R.z, baza = STREFY[z].baza * (1 + tal('pogromca') * .1), pierwszy = b ? !S.bestie[f.id] : !S.wladcy[z];
  const wyn = !b ? {} : los1 || { m: Math.random() * 100 < BESTIA_MUT ? losWaga(Object.entries(MUTACJE).filter(e => e[1].waga && !e[1].w).map(e => [e[0], e[1].waga])) : null, o: Math.random() * 100 < BESTIA_OLB }, mut = wyn.m && ma(MUTACJE, wyn.m) ? wyn.m : null, olb = !!wyn.o;
  const premia = pierwszy ? b ? BESTIA_PREMIA : Math.round(baza * 90) : 0, v = b ? Math.round(BESTIA_CENA * (1 + tal('pogromca') * .1) * (mut ? MUTACJE[mut].x : 1) * (olb ? 1.4 : 1)) : Math.round(wladcaCena(z) * (1 + tal('pogromca') * .1) * SIEC.mn.cena); S.kasa += premia;
  if (b) { S.bestie[f.id] = (S.bestie[f.id] || 0) + 1; if (R.serw) S.prez.push(-R.serw); lowy = null; nastLowy = los(180, 330); if (pierwszy) dajWedke(f.wedka); } else { S.wladcy[z] = (S.wladcy[z] || 0) + 1; if (R.serw) S.prez.push(-R.serw); }
  punktyTur(150); passa++; dodajXp((b ? 900 : 500) * (1 + z * .5));
  if (!b && !S.kompani.includes('iskra')) { S.kompani.push('iskra'); toast('Nowy kompan: ' + KOMPANI.iskra.n + '!', 'dobrze'); S.kompan = S.kompan || 'iskra'; } if (Object.keys(S.wladcy).length >= 9 && !S.kompani.includes('smoczek')) { S.kompani.push('smoczek'); toast('Nowy kompan: ' + KOMPANI.smoczek.n + '!', 'dobrze'); }
  // Zdobycz od razu trafia do siatki; „Wypuść” zamienia ją na monety
  const ryba = { f: f.id, w: olb ? f.kg[1] * los(1.05, 1.5) : los(f.kg[0], f.kg[1]), v, m: mut, o: olb, z: true }; zap('boss', ryba.w, f.id, z, v, R.serw || 0, mut, olb); if (mut) S.muty[mut] = (S.muty[mut] || 0) + 1; S.siatka.push(ryba);
  osiagniecia(); wstrzas(1); dz('plusk'); for (const k of ['#ffc83d', '#ff6a4d', '#fff']) bryzg(R.x, 0, 20, k, 1.8); R = { st: 'pokaz', f, lx: R.x, wladca: true, mut, olb, ryba, dl: 1100, od: performance.now() + (spokojnie ? 0 : 1100) };
  ramkaKarty(5, '#ffc83d'); $('zRzad').textContent = b ? 'Bestia z Wielkich Łowów' : 'Władca łowiska'; $('zRzad').style.background = '#ffc83d'; $('zNazwa').textContent = (olb ? 'Olbrzym: ' : '') + (mut ? MUTACJE[mut].n + ' odmiana: ' : '') + f.n; $('zDane').textContent = 'Pokonany! Waga: ' + waga(ryba.w) + ', wartość ' + kasa(v) + ' monet.' + (premia ? ' Premia za pierwszy raz: ' + kasa(premia) + ' monet' + (b ? ' i wędka ' + WEDKI[f.wedka].n : '') + '.' : '') + ' Możesz go zatrzymać, sprzedać później albo wpuścić do akwarium.'; $('zOpis').textContent = f.d; $('zOk').textContent = 'Do siatki'; $('zPusc').hidden = false; $('zPusc').textContent = 'Wypuść za ' + kasa(v) + ' monet'; hud(); zapisz();
}
function wypusc() { if (R.st !== 'pokaz' || !R.ryba || performance.now() - R.od < 450) return; const i = S.siatka.indexOf(R.ryba); if (i >= 0) { S.siatka.splice(i, 1); S.kasa += R.ryba.v; dz('kasa'); toast('Wypuszczasz z honorem: ' + kasa(R.ryba.v) + ' monet.', 'dobrze'); } schowajZdobycz(); zapisz(); }
// Jak mocno walczy ryba danej rzadkości i łowiska
const TRUD = [.12, .2, .27, .32, .35, .37, .4], SILA = STREFY.map((s, i) => s.sila ?? [0, 1, 2, 3, 4, 5, 6, 7, 8, 2, 5, 6, 7][i] ?? 8);
function zatnij() {
  if (R.wl !== undefined) return walka();
  // Los: 12 liczb od 0 do 1. Zalogowanym daje je serwer, po kolei.
  const los1 = SIEC.nick ? SIEC.losy.shift() : [0, Array.from({ length: 12 }, Math.random)]; if (!los1) { toast('Czekam na serwer. Zarzuć za chwilę jeszcze raz.', 'zle'); zwin(); return; }
  const u = los1[1]; if (SIEC.nick) { SIEC.losDo = los1[0]; }
  const okol = { i: S.wedka, k: S.kompan, p: przyneta() ? S.przyneta : null, d: [S.danie && S.danie.id], e: wydL.map(q => q.id) };
  const p = przyneta(), szcz = szczescie(R.x, R.ide), f0 = losujRybe(R.x, szcz, u[0]), m = moc(); let f = f0;
  if (u[1] * 100 < pas('portal')) { const l = RYBY.filter(q => q.z === f0.z && q.r > f0.r && spelnia(q.w)).sort((a, b) => a.r - b.r); if (l.length) f = l[0]; }
  let w = lerp(f.kg[0], f.kg[1], Math.pow(Math.random(), 1.9)), olb = false;
  if (u[8] < .04 + szcz * .01 + (pas('olbrzym') + tal('wielkie')) / 100 + ef('olb')) { olb = true; w = f.kg[1] * los(1.05, 1.5); }
  const naladowana = pas('ladunek') && ++licznik >= pas('ladunek'); if (naladowana) licznik = 0;
  let mut = null; if (naladowana || u[2] < .055 * (bon('mut') || 1) * m.mut * (p ? p.mut : 1) * (1 + szcz * .15)) mut = losWagaU(Object.entries(MUTACJE).filter(e => spelnia(e[1].w)).sort((a, b) => b[1].x - a[1].x).map(e => [e[0], e[1].waga]), u[3]);
  if (u[4] * 100 < pas('cekin')) mut = 'cekin';
  if (!mut && u[5] * 100 < pas('brokat')) mut = 'teczowa';
  for (const [k, v] of WEDKI[S.wedka].pas || []) if (k.startsWith('m_') && u[6] * 100 < v) mut = k.slice(2);
  for (const q of SIEC.mn.mut) if (u[7] * 100 < q.szansa) mut = q.m;
  // Ryba podarowana przez admina czeka w kolejce, aż ją wyciągniesz
  const dar = S.nast[0]; if (dar) { f = RYBA[dar.f]; olb = dar.o; w = olb ? f.kg[1] * 1.2 : los(f.kg[0], f.kg[1]); mut = dar.m || mut; }
  if (p && Math.random() * 100 >= pas('oszcz') && --S.przynety[S.przyneta] <= 0) { delete S.przynety[S.przyneta]; toast('Skończyła się przynęta: ' + p.n + '.'); S.przyneta = null; }
  const szybko = R.f < .4, tr = Math.min(dar ? .25 : 9, TRUD[f.r] + SILA[f.z] * .02), ciezka = !dar && w > m.kg; // im dalej od domu, tym silniejsze ryby
  // Rzadka i za ciężka ryba osłabia Spokój wędki (może spaść poniżej zera), nie Kontrolę.
  const spok = m.spok + bon('spok') - tr * .3 - (ciezka ? .15 : 0);
  R = { st: 'hol', los: los1[0], u, okol, x: R.x, f, w, olb, mut, ciezka, ps: (szybko ? .42 : .3) + (pas('start') + tal('zaciecie') * 2) / 100, dz: 3, mr: 5, lod: 0, szybko, czysto: true, styl: stylRyby(f), pole: .5, v: 0, szer: .225 + m.kontr * .8, ryba: .5, cel: .5, zmiana: .7, tr: Math.min(1, tr * (1 - spok * .6)), trzyma: false, tik: 0, czas: 0 };
  if (dar) { R.dar = true; toast('Prezent! Na haczyku siedzi ' + f.n + '.', 'dobrze'); } else if (f !== f0) odpal('portal', pas('portal'));
  dz('branie'); bryzg(R.x, 0, 18 + f.r * 5); wstrzas(.15 + f.r * .12); if (f.r > 3) toast(RZADKOSCI[f.r].n + ' ryba na haczyku!', 'dobrze'); if (szybko) toast('Błyskawiczne zacięcie!', 'dobrze'); if (ciezka) toast('Ta ryba jest za ciężka na twoją wędkę. Będzie trudno!', 'zle');
}
// Wybiera, dokąd ryba popłynie teraz; każdy styl robi to po swojemu
function nowyRuch() {
  const styl = R.boss ? STYLE_WLADCY[R.faza - 1] : R.styl, s = .18 + R.tr * .55, wolno = 1.35 - R.tr * .75, r = R.ryba, w = v => ogr(v, .06, .94); R.mn = 1;
  if (styl === 'sprinter') { R.rwie = !R.rwie; if (R.rwie) { R.cel = r < .5 ? los(.55, .55 + s * .7) : los(.45 - s * .7, .45); R.mn = 1.2; R.zmiana = los(.6, 1); } else { R.cel = r + los(-.03, .03); R.mn = .4; R.zmiana = los(.9, 1.7) * wolno; } R.cel = w(R.cel); return; }
  if (styl === 'lustrzana') { if (R.os === undefined) { R.os = .5; R.osC = los(.36, .64); } if (Math.abs(R.osC - R.os) < .015) R.osC = los(.3, .7); R.os += ogr(R.osC - R.os, -.012 - R.tr * .012, .012 + R.tr * .012); R.cel = w(R.os + (R.os - R.pole) * .45); R.mn = .55; R.zmiana = .12; return; }
  if (styl === 'kurier') { if (R.adres === undefined || R.jedzie) { R.jedzie = false; const q = los(.24, .3 + s * .5); R.adres = w(r + q > .94 || (r - q > .06 && Math.random() < .5) ? r - q : r + q); R.cel = r; R.mn = .3; R.zmiana = los(.85, 1.15) * wolno; } else { R.jedzie = true; R.cel = R.adres; R.mn = 1.6; R.zmiana = los(.7, .95); } return; }
  if (styl === 'pilka') { R.kier ||= r < .5 ? 1 : -1; R.odb ||= 0; if (R.kier > 0 ? r > .86 : r < .14) { R.kier *= -1; if (++R.odb > 5) { R.odb = 0; R.cel = r; R.mn = .2; R.zmiana = 1.1 * wolno; return; } if (S.dzwiek) ton(330 + R.odb * 70, .07, .05, 'sine'); } R.cel = R.kier > 0 ? .94 : .06; R.mn = .6 + R.odb * .1; R.zmiana = .06; return; }
  if (styl === 'drgacz') { R.cel = w(r + los(-.2, .2) * (1 + R.tr) + (.5 - r) * .08); R.mn = 1.5; R.zmiana = los(.25, .5); return; }
  if (styl === 'falowa') { R.gora = !R.gora; const q = los(.14, .18 + s * .3); R.cel = w(.5 + (R.gora ? q : -q)); R.mn = .78; R.zmiana = los(1, 1.5); return; }
  if (styl === 'spirala') { R.krag = ((R.krag || 0) + 1) % 6; R.gora = !R.gora; const q = R.krag * (.05 + s * .07); R.cel = w(.5 + (R.gora ? q : -q)); R.mn = .7 + R.krag * .09; R.zmiana = los(.7, 1) * wolno; return; }
  if (styl === 'skoczek') { R.str = R.str || (r < .5 ? 1 : -1); if (r > .84) R.str = -1; if (r < .16) R.str = 1; R.hop = !R.hop; R.cel = R.hop ? w(r + R.str * los(.16, .2 + s * .35)) : r; R.mn = R.hop ? 1.7 : .3; R.zmiana = R.hop ? los(.35, .5) : los(.2, .4) * wolno; return; }
  if (styl === 'spioch') { R.spi = !R.spi; if (R.spi) { R.cel = w(r + (.5 - r) * .15); R.mn = .25; R.zmiana = los(1.4, 2.4) * wolno; } else { R.cel = w(r < .5 ? r + los(.2, .22 + s) : r - los(.2, .22 + s)); R.mn = 1.3; R.zmiana = los(.6, 1); } return; }
  if (styl === 'nurek' && Math.random() < .55) { R.cel = Math.random() < .7 === r < .5 ? .07 : .93; R.zmiana = los(1.1, 2) * wolno; return; }
  if (styl === 'oszust') { if (!R.zwod) { R.zwod = Math.random() < .5 ? 1 : -1; if (r < .25) R.zwod = -1; if (r > .75) R.zwod = 1; R.cel = w(r + R.zwod * .08); R.zmiana = .32; } else { R.cel = w(r - R.zwod * los(.15, s + .1)); R.zwod = 0; R.mn = 1.15; R.zmiana = los(.9, 1.7) * wolno; } return; }
  R.cel = w(r + los(-s, s)); if (Math.abs(R.cel - r) < .06) R.cel = w(1 - r) * .3 + r * .7; R.zmiana = los(.8, 2) * wolno;
}
// Perły: zbierasz je polem holu. Dają postęp i cenę, ale kuszą, by zostawić rybę.
const PERLA_T = 2.4;
function perly(dt) {
  if (R.perla) {
    if (Math.abs(R.perla.x - R.pole) < R.szer / 2) { R.perla = null; R.perly = (R.perly || 0) + 1; R.ps += .06 + tal('perlarz') * .01 + pas('perlowa') / 100; if (pas('gwiazdozbior') && R.perly % pas('gwiazdozbior') === 0) { R.ps += R.boss ? .25 : 1; odpal('gwiazdozbior', pas('gwiazdozbior')); } R.blyskP = .4; bryzg(R.x, 0, 10, '#ffe9f4', 1.2); if (S.dzwiek) { ton(1319, .12, .07, 'sine'); ton(1760, .25, .07, 'sine', .07); } }
    else if ((R.perla.t -= dt) <= 0) R.perla = null;
  } else if ((R.nastP = (R.nastP ?? los(1.2, 2.2)) - dt) <= 0) { const d = los(.13, .32) + R.szer / 2, x = R.pole + (Math.random() < .5 ? d : -d); R.perla = { x: x < .04 || x > .96 ? ogr(R.pole * 2 - x, .04, .96) : x, t: PERLA_T }; R.nastP = los(2, 3.6) / (pas('perlowa') || pas('gwiazdozbior') ? 2 : 1); }
  R.blyskP = Math.max(0, (R.blyskP || 0) - dt);
}
// ---------- pokazy: pasywy z efektami ----------
let efekty = [], napisy = [], nrEf = Date.now() % 1e9; const mojeEf = []; // mojeEf: pokazy z ostatnich sekund, lecą do innych graczy
function odpal(id, v) {
  const q = POKAZY[id], T = typeof q.T === 'function' ? q.T(v) : q.T, e = { id, v, t: 0, T, s: Math.random(), los: Math.floor(Math.random() * 4), x: R.x || S.x };
  efekty.push(e); if (efekty.length > 8) efekty.shift(); if (SIEC.nick) { mojeEf.push([++nrEf, id, e.los, performance.now()]); if (mojeEf.length > 6) mojeEf.shift(); } (R.traf ||= []).push({ e, i: 0, t: 0 });
  if (q.tx) { napisy = napisy.filter(n => n.t < .5).slice(-1); napisy.push({ s: q.tx, k: q.k, t: 0, x: e.x }); }
  if (q.wstrzas) wstrzas(q.wstrzas); if (q.nuty && S.dzwiek) q.nuty.forEach((f, i) => ton(f, .3, .06, 'triangle', i * .07));
}
const turboNa = (m, s) => (R.tur ||= []).push({ m, t: s });
// Jedno trafienie pokazu; na władcach i bestiach działa z połową siły
function trafienie(e, i) {
  const q = POKAZY[e.id], v = e.v, sl = R.boss ? R.tw.pokaz : 1;
  if (e.id === 'karty') { if (e.los === 0) R.ps += v / 100 * sl; else if (e.los === 1) R.premia = Math.min(1.2, (R.premia || 0) + .15); else if (e.los === 2) R.lod = Math.max(R.lod, 1.5); else R.szer = Math.min(.5, R.szer + .04); }
  else if (q.ps) R.ps += Math.min(R.boss ? .2 : 1, q.ps(v, i) / 100 * sl);
  if (e.id === 'tornado' && !R.boss && (R.extra || 0) < 3 && Math.random() * 100 < v) { R.extra = (R.extra || 0) + 1; toast('Tornado porwało dodatkową rybę!', 'dobrze'); }
  if (i) return; if (q.lod) R.lod = Math.max(R.lod, typeof q.lod === 'function' ? q.lod(v) : q.lod); if (q.ciag) R.ciag = Math.max(R.ciag || 0, q.ciag); if (q.turbo) turboNa(...q.turbo(v));
  if (!q.cicho) bryzg(R.x, 0, 10, q.k, 1.4);
}
function pokazy(dt) {
  const szybciej = 1 + tal('showman') * .05, z = R.zeg ||= {};
  for (const [id, v] of WEDKI[S.wedka].pas || []) {
    const q = POKAZY[id]; if (!q) continue;
    if (id === 'szal') { if (R.w_polu && (z.szal = (z.szal ?? .7) - dt * szybciej) <= 0) { z.szal = .8; R.ps += v / 100 * (R.boss ? R.tw.pokaz : 1); odpal('szal', v); dz('klik'); efekty.at(-1).nr = R.ciosy = (R.ciosy || 0) + 1; if (R.ciosy % 3 === 0) { R.szal = 3; napisy.push({ s: 'SZAŁ!', k: '#ff8fe0', t: 0, x: R.x }); wstrzas(.4); if (S.dzwiek) [784, 988, 1175, 1568].forEach((f, i) => ton(f, .25, .06, 'triangle', i * .05)); } } continue; }
    if (id === 'disco') { R.disco = R.w_polu ? Math.min(8, (R.disco || 0) + dt * szybciej) : Math.max(0, (R.disco || 0) - dt * 4); continue; }
    if (!q.co || (q.raz && z[id] === 'raz') || !(R.w_polu || q.zawsze)) continue;
    if ((z[id] = (z[id] ?? q.co * .6) - dt * szybciej) > 0) continue; z[id] = q.raz ? 'raz' : q.co;
    if (!q.szansa || Math.random() * 100 < v) odpal(id, v);
  }
  for (const h of R.traf || []) { h.t += dt; const k = POKAZY[h.e.id].kiedy || []; while (h.i < k.length && h.t >= k[h.i]) trafienie(h.e, h.i++); }
  if (R.traf) R.traf = R.traf.filter(h => h.i < (POKAZY[h.e.id].kiedy || []).length);
  R.szal = Math.max(0, (R.szal || 0) - dt); for (const q of R.tur || []) q.t -= dt; if (R.tur) R.tur = R.tur.filter(q => q.t > 0);
  R.przysp = Math.max(1, 1 + R.szal / 2, ...(R.tur || []).map(q => q.m)) * (1 + pas('disco') * Math.floor(R.disco || 0) / 100);
}
// Pomoc: gracze stojący blisko dodają sił w holu, każdy po 10%, liczą się trzej najbliżsi
const POMOC = { zasieg: 420, sila: .1, max: 3 };
const pomocnicy = () => !SIEC.nick ? [] : [...SIEC.inni.values()].filter(q => q.st !== 'nurek' && Math.abs(q.px - S.x) < POMOC.zasieg).sort((a, b) => Math.abs(a.px - S.x) - Math.abs(b.px - S.x)).slice(0, POMOC.max);
function rysujPomoc(x, y) {
  pomocnicy().forEach((q, j) => {
    const X = q.px, Y = (q.tryb === 'lodz' ? fala(q.px) - 9 : grunt(q.px, WYSPY[q.wyspa] || WYSPY[0])) - 30, mx = (X + x) / 2, my = Math.min(Y, y) - 90 - j * 18, k = ['#8fffd0', '#ffe08a', '#a8d8ff'][j];
    c.lineCap = 'round'; c.strokeStyle = k; c.lineWidth = 2.5; c.globalAlpha = .3; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(mx, my, x, y); c.stroke();
    for (let i = 0; i < (spokojnie ? 2 : 6); i++) { const u = spokojnie ? (i + 1) / 3 : (t * .7 + i / 6) % 1, v = 1 - u; c.globalAlpha = Math.sin(u * 3.14) * .95; owal(c, v * v * X + 2 * v * u * mx + u * u * x, v * v * Y + 2 * v * u * my + u * u * y, 4.5 - u * 1.5, 4.5 - u * 1.5, i % 2 ? '#ffffff' : k); }
  }); c.globalAlpha = 1;
}
const holX = () => 1 + pomocnicy().length * POMOC.sila + (pas('turbo') + tal('szybkie') * 6) / 100 + ((RUNY[S.runy[S.wedka]] || {}).hol || 0) + ef('hol');
// Pokazy innych graczy: tylko obraz, bez dźwięku i trzęsienia, u najwyżej 6 najbliższych naraz
function rysujEfektyInnych() {
  if (S.ukryj || !S.efInni) return; const teraz = performance.now(), l = [...SIEC.inni.values()].filter(q => q.hx !== null && Math.abs(q.hx - kam) < W / Z / 2 + 400 && (q.st === 'hol' || q.pok.length)).sort((a, b) => Math.abs(a.px - S.x) - Math.abs(b.px - S.x)).slice(0, 6);
  for (const q of l) {
    const x = q.hx, y = q.tryb === 'lodz' ? fala(q.px) - 9 : grunt(q.px, WYSPY[q.wyspa] || WYSPY[0]);
    if (q.st === 'hol') { if (q.moc > 1.05) { c.save(); rysujSzal(c, t, x, Math.min(1, (q.moc - 1) / 1.2), false); c.restore(); }
      for (const [id, v] of WEDKI[q.wedka].pas || []) if (STALE_POKAZY[id] && (id !== 'turbo' || !spokojnie)) { c.save(); STALE_POKAZY[id](c, t, v, { x, gx: q.px, gy: y, kier: q.kier, kat: -.5, poziom: q.disco || 0, perly: 0 }); c.restore(); } }
    for (const e of q.pok) { const u = (teraz - e.od) / 1000 / e.T; if (u < 1) { c.save(); RYSUJ_POKAZ[e.id](c, u, t, { x, gx: q.px, gy: y - 24, s: e.s, los: e.los }); c.restore(); } }
  }
  c.globalAlpha = 1;
}
function ruchEfektow(dt) { for (const e of efekty) e.t += dt; efekty = efekty.filter(e => e.t < e.T); for (const n of napisy) n.t += dt; napisy = napisy.filter(n => n.t < 1.2); }
function rysujPokazy() {
  const g = pozGracza(), h = R.st === 'hol', x = h ? R.x + (R.ryba - .5) * 90 : 0;
  if (h && R.przysp > 1.05) rysujSzal(c, t, x, Math.min(1, (R.przysp - 1) / 1.2), R.szal > 0);
  if (h) for (const [id, v] of WEDKI[S.wedka].pas || []) if (STALE_POKAZY[id] && (id !== 'turbo' || !spokojnie)) { c.save(); STALE_POKAZY[id](c, t, v, { x, gx: S.x, gy: g.y, kier: S.kier, kat: katWedki().kat, poziom: Math.floor(R.disco || 0), perly: (R.perly || 0) % (pas('gwiazdozbior') || 1) }); c.restore(); }
  if (h && !S.ukryj) rysujPomoc(x, 6); if (h) rysujWyskok();
  for (const e of efekty) { c.save(); RYSUJ_POKAZ[e.id](c, e.t / e.T, t, { x: h ? x : e.x, gx: S.x, gy: g.y - 24, s: e.s, los: e.los }); c.restore(); }
  c.textAlign = 'center'; c.lineJoin = 'round'; for (const n of napisy) { const q = Math.min(1, n.t * 7), y = -214 - n.t * 22; c.save(); c.translate(n.x, y); c.scale(.5 + q * .5, .5 + q * .5); c.globalAlpha = Math.min(1, (1.2 - n.t) * 3); c.font = '800 54px "Baloo 2","Arial Black",sans-serif'; c.strokeStyle = '#10131f'; c.lineWidth = 11; c.strokeText(n.s, 0, 0); c.fillStyle = n.k; c.fillText(n.s, 0, 0); c.restore(); } c.globalAlpha = 1;
}
// Wyskok: w trakcie holu ryba wyskakuje z wody. Kliknięcie, gdy pierścień dojdzie do złotego koła, daje skok postępu.
let skokow = 0; // trafione wyskoki od wejścia do gry: po pierwszym podpowiedź znika
const SKOK = { T: 1.25, cel: .72, dobrze: .13, idealnie: .05, progi: [.5, .74] };
function wyskoki(dt) {
  if (R.skok) { if ((R.skok.t += dt) >= SKOK.T) { R.skok = null; bryzg(R.x, 0, 26, '#e9fbf6', 1.3); dz('plusk'); } return; }
  const n = R.skokow || 0, ile = R.boss ? 1 : R.f.r < 1 ? 0 : R.f.r < 3 ? 1 : 2; if (n >= ile || R.ps < SKOK.progi[n] || R.ps > .93 || R.czas < 1.2) return;
  R.skokow = n + 1; R.skok = { t: 0, wynik: 0, s: Math.random() }; bryzg(R.x, 0, 34, '#e9fbf6', 1.7); wstrzas(.25); dz('plusk'); if (S.dzwiek) ton(330, .35, .08, 'triangle', 0, 880); 
}
function kontra() {
  const q = R.skok; if (!q || q.wynik) return; const d = Math.abs(q.t / SKOK.T - SKOK.cel); q.kiedy = q.t;
  if (d > SKOK.dobrze) { q.wynik = -1; napisy.push({ x: R.x, s: 'PUDŁO', k: '#b8c8d4', t: 0 }); return; }
  const id = d <= SKOK.idealnie; q.wynik = id ? 2 : 1; skokow++; R.ps += id ? .18 : .1; napisy.push({ x: R.x, s: id ? 'IDEALNIE!' : 'DOBRZE!', k: id ? '#ffd24f' : '#8fffd0', t: 0 });
  wstrzas(id ? .5 : .25); for (const k of id ? ['#ffd24f', '#ffffff', '#ff9fd0'] : ['#8fffd0', '#ffffff']) bryzg(R.x, -70, 12, k, 1.6); if (S.dzwiek) (id ? [784, 1047, 1568] : [659, 988]).forEach((f, i) => ton(f, .22, .09, 'triangle', i * .06));
}
const wLocie = (q, u = q.t / SKOK.T) => ({ x: R.x + (u - .5) * 130 * (q.s < .5 ? 1 : -1), y: -Math.sin(u * Math.PI) * 150 + 8 });
// Ryba w locie: łuk nad wodą, krople za ogonem i błysk po trafieniu
function rysujWyskok() {
  const q = R.skok; if (!q) return; const u = q.t / SKOK.T, kier = q.s < .5 ? 1 : -1, { x, y } = wLocie(q), kat = -Math.cos(u * Math.PI) * .95, r = R.boss ? 150 : 40 + R.f.r * 6;
  if (BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, x, y, r * 2.4, q.wynik > 0 ? '#ffd24f' : RZADKOSCI[R.f.r].k, .5));
  if (!spokojnie) for (let i = 0; i < 14; i++) { const v = u - i * .022 - .02; if (v < 0) break; const X = R.x + (v - .5) * 130 * kier, Y = -Math.sin(v * Math.PI) * 150 + 8 + i * i * .5; c.globalAlpha = (1 - i / 14) * .8; owal(c, X + Math.sin(i * 7) * 9, Y + Math.cos(i * 5) * 7, 4.5 - i * .25, 4.5 - i * .25, i % 3 ? '#dff8ff' : '#ffffff'); }
  c.globalAlpha = 1; c.save(); c.translate(x, y); c.scale(kier, 1); c.rotate(kat); rysujRybe(c, R.f, 0, 0, r, t * 2.2, {}); c.restore();
  if (q.wynik > 0) { const v = (q.t - q.kiedy) / .35; if (v < 1) { c.globalAlpha = 1 - v; c.strokeStyle = q.wynik > 1 ? '#ffd24f' : '#8fffd0'; c.lineWidth = 10 * (1 - v); c.beginPath(); c.arc(x, y, r + v * 120, 0, 7); c.stroke(); if (q.wynik > 1) gwiazda(c, x, y, 70 * (1 - v), '#ffffff', t * 2, 4, .16); c.globalAlpha = 1; } }
}
function hol(dt) {
  if (R.czekaS) return;
  R.czas += dt; R.v += (R.trzyma ? 2.7 : -2.4) * dt; R.v *= Math.exp(-1.5 * dt); R.pole += R.v * dt;
  const a = R.szer / 2; if (R.pole < a) { R.pole = a; R.v = Math.abs(R.v) * .3; } if (R.pole > 1 - a) { R.pole = 1 - a; R.v = -Math.abs(R.v) * .3; }
  if ((R.zmiana -= dt) <= 0) nowyRuch();
  perly(dt); pokazy(dt); wyskoki(dt);
  if (pas('dzgn') && (R.dz -= dt) <= 0) { R.dz = 3; R.ps += pas('dzgn') / 100; bryzg(R.x, 0, 8, WEDKI[S.wedka].k); dz('klik'); }
  if (pas('rewia') && R.w_polu && (R.rew = (R.rew ?? 1.5) - dt) <= 0) { R.rew = 3; R.ps += pas('rewia') / 100; R.lod = Math.max(R.lod, 1); for (const k of ['#ff5fc8', '#ffd24f', '#7ff0ff', '#b08fff', '#8dff9f']) bryzg(R.x, -4, 9, k, 1.7); if (S.dzwiek) [784, 988, 1175, 1568].forEach((f, i) => ton(f, .22, .07, 'triangle', i * .06)); }
  if (pas('mroz') && (R.mr -= dt) <= 0) { R.mr = 5; R.lod = Math.max(R.lod, pas('mroz')); } R.lod = Math.max(0, R.lod - dt);
  if (R.w_polu && pas('cisza')) R.tr = Math.max(.05, R.tr * Math.exp(-pas('cisza') / 100 * dt)); if (pas('magnes')) R.v += ogr(R.ryba - R.pole, -.3, .3) * pas('magnes') * 9 * dt;
  const mx = R.lod || R.skok ? 0 : (.2 + R.tr * .62) * (R.mn || 1) * dt; if (R.ciag > 0) { R.ciag -= dt; R.ryba += (R.pole - R.ryba) * Math.min(1, dt * 6); } else R.ryba += ogr((R.cel - R.ryba) * 4 * dt, -mx, mx);
  if (WEDKI[S.wedka].fx === 'gwiazdy' && S.dzwiek && (R.nuta = (R.nuta || 0) - dt) <= 0) { R.nuta = .32; ton([523, 587, 698, 784, 880, 1047][Math.floor(los(0, 6))], .7, .045); }
  R.w_polu = Math.abs(R.ryba - R.pole) < a + .012;
  if (!R.skok) R.ps += R.w_polu ? dt / (5 + RZADKOSCI[R.f.r].trud * 7) * holX() * R.przysp * (R.ciezka ? .75 : R.boss ? R.tw.hol : 1) : R.czas < 1.2 ? 0 : -dt / (8.5 - R.tr * 3.5) * (1 - tal('cierpliwosc') * .04);
  if (R.w_polu && (R.tik -= dt) <= 0) { dz('tik'); R.tik = .11; } if (Math.random() < dt * 8) bryzg(R.x, 0, 2);
  if (!R.w_polu && !R.skok && R.czas > 1.2) R.czysto = false; if (pas('cios') && R.ps >= pas('cios') / 100) R.ps = 1;
  if (R.boss) { R.zapas = Math.min(.12, (R.zapas ?? .12) + R.tw.limit * (R.szal > 0 ? 1 + pas('szal') / 10 : 1) * dt); const d = R.ps - (R.ps0 ?? R.tw.start); if (d > 0) { const u = Math.min(d, R.zapas); R.ps -= d - u; R.zapas -= u; } }
  if (R.ps <= 0 && pas('ratunek') && !R.ratunek) { R.ratunek = true; R.ps = pas('ratunek') / 100; toast('Druga szansa! Ryba wraca.', 'dobrze'); }
  if (R.ps <= 0 && pas('odrodzenie') && !R.odr) { R.odr = true; R.ps = pas('odrodzenie') / 100; turboNa(2, 4); odpal('odrodzenie', pas('odrodzenie')); }
  R.ps0 = R.ps;
  if (R.ps >= 1 && R.boss && R.faza < 3) { R.faza++; R.zmiana = 0; R.ps = R.ps0 = R.tw.start; R.tr *= R.tw.faza; R.czas = 0; wstrzas(.8); dz('zdobycz', 2); bryzg(R.x, 0, 30, '#ffc83d', 1.6); toast('Faza ' + R.faza + ' z 3! Władca się wścieka.', 'zle'); }
  else if (R.ps >= 1) R.boss ? wygrana() : zlap(); else if (R.ps <= 0) { passa = 0; dz('zle'); toast(R.f.bestia ? R.f.n + ' się wyrwał! Zarzucaj dalej, póki tu jest.' : R.boss ? 'Władca uciekł. Jeszcze wróci.' : R.f.r > 2 ? 'Zerwała się! ' + RZADKOSCI[R.f.r].n + ' ryba uciekła.' : 'Ryba uciekła. Spróbuj jeszcze raz.', 'zle'); zwin(); }
}
function wartosc(f, w, mut, olb) { const sr = (f.kg[0] + f.kg[1]) / 2; return Math.max(1, Math.round(Math.min(wladcaCena(f.z) * RYBA_MAX, STREFY[f.z].baza * RZADKOSCI[f.r].mnoz * Math.pow(w / sr, .6) * (mut ? MUTACJE[mut].x : 1) * (olb ? 1.4 : 1) * moc().cena) * SIEC.mn.cena)); }
function zlap() {
  const { f, w, mut, olb, szybko, czysto } = R, ileP = Math.min(5, R.perly || 0), midas = R.u[9] * 100 < pas('midas'), v = Math.round(wartosc(f, w, mut, olb) * (midas ? 3 : 1) * (czysto ? 1.15 : 1) * (1 + ileP * (.06 + tal('perlarz') * .01)) * (1 + Math.min(10 + tal('rozped'), passa) * .02) * (1 + (R.premia || 0))), dod = R.extra || 0, premia = R.premia || 0, rz = RZADKOSCI[f.r], byl = S.atlas[f.id], nowa = !byl;
  const nrL = R.los, okol = R.okol; okol.d.push(S.danie && S.danie.id); for (const q of wydL) if (!okol.e.includes(q.id)) okol.e.push(q.id); zap('r', nrL, f.id, w, v, mut, olb, R.dar ? 'nast' : 'g', okol);
  S.siatka.push({ f: f.id, w, v, m: mut, o: olb, z: f.r > 4 }); S.zlowione++; S.atlas[f.id] = { n: (byl ? byl.n : 0) + 1, w: Math.max(w, byl ? byl.w : 0) };
  if (R.dar) S.nast.shift(); passa++; if (mut) S.muty[mut] = (S.muty[mut] || 0) + 1;
  // Zguba trafia się na Strychu w 12% połowów i zawsze jest to coś, czego jeszcze nie ma w gablocie
  if (!R.dar && f.z === 31 && strefa(R.x) === 31 && S.zguby.length < ZGUBY.length) { const nr = SIEC.nick ? nrL : 1 + Math.floor(Math.random() * 1e9); if (nr && ziarno(nr, 775, 5) < .12) { const w = ZGUBY.map((q, i) => i).filter(i => !S.zguby.includes(i)), i = w[Math.floor(ziarno(nr, 776, 5) * w.length)]; S.zguby.push(i); toast('Do gabloty trafia zguba: ' + ZGUBY[i][0] + '.', 'dobrze', 5000); } }
  if (!R.dar && !S.skarb && f.z === strefa(R.x)) { const nr = SIEC.nick ? nrL : 1 + Math.floor(Math.random() * 1e9); if (nr && ziarno(nr, 771, 5) < SKARB.szansa) { S.skarb = { nr, z: f.z }; zap('mapa', 0, nr); toast('Ryba miała przy sobie mapę skarbu! Płyń do złotej boi.', 'dobrze', 5000); } }
  echo = f.r >= 2; let extra = czysto ? ' Czysty hol: +15%.' : ''; if (ileP) extra += ' Perły: ' + ileP + ', +' + ileP * (6 + tal('perlarz')) + '%.'; if (passa > 2) extra += ' Passa ' + passa + '.'; if (R.u[10] * 100 < pas('podwoj')) { zap('r', nrL, f.id, w, v, mut, olb, 'x2', okol); S.siatka.push({ f: f.id, w, v, m: mut, o: olb, z: f.r > 4 }); S.zlowione++; extra += ' Podwójny połów!'; }
  if (f.r > 4) extra += ' Jest zablokowana w siatce, więc nie sprzedasz jej przypadkiem.'; if (premia) extra += ' Karty: +' + Math.round(premia * 100) + '%.';
  if (midas) extra += ' Złota łapa: cena ×3!';
  { const n = (R.u[11] * 100 < pas('siec') ? 2 : 0) + dod; if (n) { const l = Array.from({ length: n }, () => { const q = losujRybe(R.x, 0, Math.random(), 3), m = los(q.kg[0], q.kg[1]), y = S.atlas[q.id], c2 = wartosc(q, m, null, false); zap('r', nrL, q.id, m, c2, null, false, 'extra', okol); S.siatka.push({ f: q.id, w: m, v: c2, m: null, o: false, z: q.r > 4 }); S.zlowione++; S.atlas[q.id] = { n: (y ? y.n : 0) + 1, w: Math.max(m, y ? y.w : 0) }; return q.n; }); extra += ' Dodatkowo: ' + l.join(', ') + '.'; } }
  if (Math.random() * 100 < pas('skarb')) { const q = Math.round(STREFY[f.z].baza * los(3, 8)); S.kasa += q; zap('skarb', q, nrL); extra += ' Skarb: ' + kasa(q) + ' monet!'; }
  let info = waga(w) + ', wartość ' + kasa(v) + ' monet.';
  if (nowa) { const b = Math.round(STREFY[f.z].baza * rz.mnoz * 1.5); S.kasa += b; info += ' Nowy gatunek, premia ' + kasa(b) + '.'; } else if (w > byl.w) info += ' Twój nowy rekord!'; extra += punktyTur(PUNKTY[f.r] * (mut ? 1.5 : 1) * (olb ? 1.3 : 1) * (czysto ? 1.2 : 1) + ileP * 2); info += extra;
  dodajXp(rz.xp * (1 + f.z * .5) * (nowa ? 2 : 1) * mnozXp() * (bon('xp') || 1) * SIEC.mn.xp); postepZlecen(f, w, czysto); fabula(f, mut); wyprawy({ f, mut, olb, szybko, czysto }); if (!R.dar) tropy(f, nrL); osiagniecia();
  if (Object.keys(S.atlas).length === RYBY.length && !S.wedki.includes(8)) { S.wedki.push(8); toast('Komplet atlasu! Dostajesz wędkę Wąs Pramatki.', 'dobrze'); }
  dz('plusk'); wstrzas(f.r * .15); bryzg(R.x, 0, 24); if (f.r > 1) bryzg(R.x, -6, 12 + f.r * 6, RZADKOSCI[f.r].k, 1.5); R = { st: 'pokaz', f, mut, olb, lx: R.x, dl: f.r > 2 ? 950 : 620, od: performance.now() + (spokojnie ? 0 : f.r > 2 ? 950 : 620) };
  ramkaKarty(f.r, rz.k); $('zRzad').textContent = rz.n; $('zRzad').style.background = rz.k; $('zNazwa').textContent = (olb ? 'Olbrzym: ' : '') + (mut ? MUTACJE[mut].n + ' odmiana: ' : '') + f.n;
  $('zPusc').hidden = true; $('zOk').textContent = 'Do siatki'; $('zDane').textContent = info; $('zOpis').textContent = f.d; if (S.samouczek < 2) S.samouczek = 2; hud(); zapisz();
}
// Ramka karty: kolor rzadkości, od legendarnej pulsuje, mityczne ryby i władcy mają tęczę
function ramkaKarty(r, k) { const e = $('zdobycz').querySelector('.etykieta'); e.style.setProperty('--rz', k); e.dataset.r = r; }
function schowajZdobycz() { if (R.st !== 'pokaz' || performance.now() - R.od < 450) return; const dobra = R.wladca || R.f.r > 2 || R.mut; $('zdobycz').hidden = true; zwin(); if (dobra) { gestW = null; zrobGest('radosc'); } }
const xpDo = p => Math.round(45 * Math.pow(p, 1.45));
function dodajXp(n) { S.xp += n; while (S.xp >= xpDo(S.poz)) { S.xp -= xpDo(S.poz); S.poz++; const b = 20 * S.poz; S.kasa += b; toast('Poziom ' + S.poz + '! Premia ' + kasa(b) + ' monet i punkt talentu.', 'dobrze'); } }

// ---------- zlecenia ----------
function noweZlecenie() {
  const z = Math.floor(los(0, S.dalej + 1)), b = STREFY[z].baza, t = ['ryba', 'strefa', 'rzad', 'kg', 'styl', 'czysto', STREFY[z].godz === undefined ? 'noc' : 'strefa'][Math.floor(los(0, 7))], q = { t, z, ile: 0 };
  if (t === 'ryba') { const f = losWaga(RYBY.filter(r => r.z === z && r.r < 3).map(r => [r, 1])); q.f = f.id; q.cel = f.r > 1 ? 1 : Math.floor(los(2, 4)); q.nag = b * RZADKOSCI[f.r].mnoz * q.cel * 3; }
  if (t === 'strefa') { q.cel = Math.floor(los(4, 8)); q.nag = b * q.cel * 1.7; }
  if (t === 'rzad') { q.r = Math.random() < .7 ? 1 : 2; q.cel = q.r > 1 ? 1 : 3; q.nag = b * (q.r > 1 ? 8 : 7); }
  if (t === 'kg') { q.cel = Math.ceil(RYBY.filter(r => r.z === z && r.r < 2).reduce((a, r) => a + r.kg[1], 0) * .5); q.nag = b * 9; }
  if (t === 'styl') { const f = losWaga(RYBY.filter(r => r.z === z && r.r < 3 && !r.w).map(r => [r, RZADKOSCI[r.r].waga])); q.s = stylRyby(f); q.cel = f.r > 1 ? 1 : f.r ? 2 : 4; q.nag = b * (f.r > 1 ? 10 : 9); }
  if (t === 'czysto') { q.cel = Math.floor(los(3, 6)); q.nag = b * q.cel * 2.5; }
  if (t === 'noc') { q.cel = Math.floor(los(4, 7)); q.nag = b * q.cel * 2; }
  q.nag = Math.round(q.nag / 5) * 5; return q;
}
const opisZlec = q => q.t === 'styl' ? 'Złów w łowisku ' + STREFY[q.z].n + ' ryby o stylu ' + STYLE[q.s].n : q.t === 'czysto' ? 'Zrób czyste hole w łowisku ' + STREFY[q.z].n : q.t === 'noc' ? 'Złów nocą ryby w łowisku ' + STREFY[q.z].n : q.t === 'ryba' ? 'Złów: ' + RYBA[q.f].n : q.t === 'strefa' ? 'Złów ryby w łowisku ' + STREFY[q.z].n : q.t === 'rzad' ? 'Złów w łowisku ' + STREFY[q.z].n + ' ryby rzadkości ' + RZADKOSCI[q.r].n + ' lub lepszej' : 'Złów łącznie ' + waga(q.cel) + ' ryb w łowisku ' + STREFY[q.z].n;
function postepZlecen(f, w, czysto) { for (const q of S.zlecenia) { if (q.ile >= q.cel) continue; if (q.t === 'ryba' ? q.f === f.id : q.z === f.z && (q.t !== 'rzad' || f.r >= q.r) && (q.t !== 'styl' || stylRyby(f) === q.s) && (q.t !== 'czysto' || czysto) && (q.t !== 'noc' || noc() > .5)) { q.ile = Math.min(q.cel, q.ile + (q.t === 'kg' ? w : 1)); if (q.ile >= q.cel) toast('Zlecenie gotowe. Odbierz nagrodę!', 'dobrze'); } } }

// ---------- fabuła i osiągnięcia ----------
const krokFab = () => FABULA[S.fab.i];
const stanFab = q => Math.min(q.cel, q.t === 'atlas' ? Object.keys(S.atlas).length : q.t === 'plyn' ? +(S.dalej >= q.z) : S.fab.ile);
const opisFab = q => ({ n: 'Złów dowolne ryby', strefa: 'Złów ryby na łowisku ' + STREFY[q.z || 0].n, rzad: 'Złów ryby rzadkości ' + RZADKOSCI[q.r || 0].n + ' lub lepszej', mut: 'Złów ryby z mutacją', atlas: 'Odkryj gatunki w atlasie', plyn: 'Dopłyń na łowisko ' + STREFY[q.z || 0].n })[q.t];
function fabula(f, mut) { const q = krokFab(); if (!q) return; if (q.t === 'n' || (q.t === 'strefa' && f.z === q.z) || (q.t === 'rzad' && f.r >= q.r) || (q.t === 'mut' && mut)) S.fab.ile++; if (stanFab(q) >= q.cel && S.fab.pow !== S.fab.i) { S.fab.pow = S.fab.i; toast('Rozdział gotowy. Zajrzyj do Zleceń!', 'dobrze'); } }
function dajWedke(i) { if (S.wedki.includes(i)) return; S.wedki.push(i); toast('Nowa wędka: ' + WEDKI[i].n + '!', 'dobrze'); }
function osiagniecia() {
  for (const [k, n, progi, fn] of OSIAGNIECIA) while ((S.osi[k] || 0) < progi.length && fn(S) >= progi[S.osi[k] || 0]) { S.osi[k] = (S.osi[k] || 0) + 1; const v = Math.round(60 * Math.pow(7, Math.min(7, S.osi[k]))); S.kasa += v; toast('Osiągnięcie: ' + n + ' ' + progi[S.osi[k] - 1] + '. Premia ' + kasa(v) + '.', 'dobrze'); }
  if (Object.keys(MUTACJE).every(k => !MUTACJE[k].waga || S.muty[k])) dajWedke(98); if (S.wedki.length >= 60) dajWedke(99);
}
// Wyprawy: kilka kroków, na końcu wędka
const stanWyp = w => S.wyp[w.id] || (S.dalej >= w.po && (!w.po2 || ukonczona(w.po2)) ? (S.wyp[w.id] = { k: 0, ile: 0 }) : null);
const ileWyp = (w, q) => { const k = w.kroki[q.k]; return Math.min(k.cel, k.t === 'atlas' ? Object.keys(S.atlas).length : k.t === 'gatunki' ? pogodoweTajne(S.atlas) : k.t === 'daj' ? S.kasa : q.ile); };
// Kolejność na liście: gotowy krok, potem im bliżej końca kroku, tym wyżej, na dole zablokowane i ukończone
const kolejWyp = w => { const q = stanWyp(w); if (!q) return -1; if (q.k >= w.kroki.length) return -2; const u = ileWyp(w, q) / w.kroki[q.k].cel; return u >= 1 ? 2 : u; };
const otwarte = i => S.mapy.includes(i) || WYPRAWY.some(w => S.wyp[w.id] && w.kroki.some((k, j) => k.otw === i && S.wyp[w.id].k > j));
const opisKroku = k => ({ noc: 'Złów ryby nocą', mokro: 'Złów ryby w deszczu lub burzy', czysto: 'Zrób czyste hole (ryba cały czas w polu)', szybko: 'Zatnij błyskawicznie i złów', olb: 'Złów olbrzymy', daj: 'Zapłać monety', skarb: 'Wyłów skarby z map', dostawa: 'Doręcz paczki Poczty Wydry', gatunki: 'Odkryj na tajnych mapach gatunki zależne od pory lub pogody', styl: 'Złów ryby o stylu ' + (STYLE[k.s] || STYLE.spokojna).n, pog: 'Złów ryby ' + (WARUNKI[k.p] || '') })[k.t] || opisFab(k);
function wyprawy(o) {
  const mokro = pogoda === 'deszcz' || pogoda === 'burza';
  for (const w of WYPRAWY) { const q = stanWyp(w); if (!q || q.k >= w.kroki.length) continue; const k = w.kroki[q.k], przed = ileWyp(w, q);
    if ({ noc: noc() > .5, mokro, czysto: o.czysto, szybko: o.szybko, olb: o.olb, mut: !!o.mut, strefa: o.f.z === k.z, rzad: o.f.r >= k.r, styl: stylRyby(o.f) === k.s, pog: pogoda === k.p }[k.t]) q.ile++;
    if (k.t !== 'daj' && przed < k.cel && ileWyp(w, q) >= k.cel) toast('Krok wyprawy gotowy: ' + w.n, 'dobrze'); }
}
// Tropy: trzy zagadki dziennie (doba liczona czasem serwera). Poszlaki odkrywają się z kolejnymi połowami.
const tropDzien = () => Math.floor(zegar() / 86400);
function tropRyba(d, i) { const p = TROPY.poziomy[i], l = RYBY.filter(r => r.z >= p.od && r.z <= p.do && p.r.includes(r.r) && !r.w); return l[Math.floor(ziarno(d, i, 4242) * l.length)]; }
function tropStan() { const d = tropDzien(); if (S.trop.d !== d) S.trop = { d, m: 0, c: 0, n: S.trop.n }; return S.trop; }
const tropPoszlak = () => TROPY.progi.filter(p => tropStan().c >= p).length;
const tropNagroda = (i, ile = tropPoszlak()) => Math.round(STREFY[tropRyba(tropDzien(), i).z].baza * TROPY.poziomy[i].x * TROPY.mnoz[ile - 1]);
const tropRanga = () => TROPY.rangi.filter(q => S.trop.n >= q[0]).at(-1)[1];
function tropy(f, los) {
  const s = tropStan(), i = [0, 1, 2].find(j => !(s.m & 1 << j) && tropRyba(s.d, j).id === f.id), przed = tropPoszlak();
  if (i !== undefined) {
    const v = tropNagroda(i), r0 = tropRanga(); s.m |= 1 << i; s.n++; S.kasa += v; zap('trop', v, s.d, i, los); toast('Trop rozwiązany: ' + f.n + '! +' + kasa(v) + ' monet.', 'dobrze', 5000);
    if (tropRanga() !== r0) toast('Nowa ranga: ' + tropRanga(), 'dobrze', 5000); if (S.dzwiek) [523, 659, 784, 1047].forEach((q, j) => ton(q, .25, .09, 'triangle', j * .08));
    if (s.n >= TROPY.cel && !S.wedki.includes(TROPY.wedka)) { S.wedki.push(TROPY.wedka); toast('Dostajesz wędkę ' + WEDKI[TROPY.wedka].n + '!', 'dobrze', 6000); }
  }
  s.c++; if (s.m !== 7 && tropPoszlak() > przed) toast('Nowa poszlaka w Tropach!', 'dobrze');
}
const KSZTALT = { ryba: 'zwykłą rybę', miecz: 'coś z ostrym nosem', wegorz: 'coś długiego i wijącego się', krab: 'coś ze szczypcami', kula: 'coś okrągłego', plaszczka: 'coś płaskiego', zolwryba: 'coś w pancerzu', meduza: 'coś z parzydełkami', latarnia: 'coś ze światełkiem', rekin: 'coś z płetwą na grzbiecie', kalmar: 'coś z mackami' };
// Wspólny połów: cel dnia dla całego serwera, liczy go i nagradza serwer
const POLOW_OPIS = { kazda: 'Złówcie razem ryby. Liczy się każda.', rzadka: 'Złówcie razem ryby rzadkie albo lepsze.', mut: 'Złówcie razem ryby z mutacją.', olb: 'Złówcie razem olbrzymy.' };
function nowyPolow(p) { const s = SIEC.polow; SIEC.polow = p || null; if (p && s && s.cel === p.cel && s.ile < s.cel && p.ile >= p.cel) { toast('Wspólny połów zakończony! Cel dnia zapełniony.', 'dobrze', 6000); dz('zdobycz', 4); } }
// Turniej Graczy: pierwsze 10 minut każdej godziny, punkty i nagrody liczy serwer
let turgOd = 0; const turgZost = () => Math.max(0, Math.ceil(SIEC.turg.zost - (performance.now() - turgOd) / 1000)), minSek = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), turgGra = () => !!(SIEC.turg && SIEC.turg.trwa && SIEC.turg.ryby);
function nowyTurg(p) {
  const s = SIEC.turg; SIEC.turg = p || null; turgOd = performance.now(); if (!p || !s || !gra) return;
  if (p.trwa && !s.trwa) { toast('Turniej Graczy wystartował! 10 minut, liczy się każda ryba.', 'dobrze', 6000); dz('zdobycz', 2); }
  if (!p.trwa && s.trwa && p.ryby) { toast('Koniec Turnieju Graczy! Twoje miejsce: ' + p.m + '. Nagroda zaraz przyjdzie.', 'dobrze', 6000); dz('zdobycz', 4); }
}
const turgLista = l => l.map(([n, p, ja], i) => `<div class="wiersz${ja ? ' fab' : ''}"><div class="pasek"><b>${i + 1}. ${n}</b><span>${p} pkt</span></div></div>`).join('');
// Prognoza: kolejkę pogód trzyma serwer, więc u każdego jest taka sama
const ZNAK_POG = { slonce: '#ffd24f', chmury: '#c8d4dc', deszcz: '#6fa8dc', mgla: '#dfe8e8', burza: '#5a5fa8', snieg: '#f4fbff', tecza: '#ff8fc0', meteory: '#ff9f5f', zlota: '#ffb52f', wiatr: '#9fd0a8', zacmienie: '#2a2038', przyplyw: '#4fc8ff', banki: '#e0b8ff', upal: '#ff9a4f' };
function oknoPrognozy() {
  const q = SIEC.prognoza; if (!SIEC.nick || !q || !q[1].length) return ''; const min = (performance.now() - q[0]) / 1000, bon = p => [p.szcz && 'Szczęście +' + kasa(Math.round(p.szcz * 100)), p.tempo > 1 && 'Tempo brań ×' + String(p.tempo).replace('.', ','), p.cena > 1 && 'Ceny ryb ×' + String(p.cena).replace('.', ',')].filter(Boolean);
  return '<h3>Prognoza pogody</h3><div class="prognoza">' + q[1].filter(([k]) => ma(POGODY, k)).map(([k, za]) => `<div><i style="background:${ZNAK_POG[k] || '#c8d4dc'}"></i><b>${POGODY[k].n}</b><small>${'Za ' + minSek(Math.max(0, Math.round(za - min)))}</small>${bon(POGODY[k]).map(x => `<small>${x}</small>`).join('')}</div>`).join('') + '</div>';
}
function oknoTurg() {
  const p = SIEC.turg; if (!SIEC.nick || !p) return ''; const s = turgZost();
  return `<h3>Turniej Graczy</h3><p>Pierwsze 10 minut każdej godziny ścigasz się z innymi graczami. Łowisko nie ma znaczenia: punkty dają rzadkość, mutacje i olbrzymy. Podium dostaje duże nagrody, reszta mniejszą za udział.</p><div class="wiersz"><b>${p.trwa ? 'Trwa! Do końca: ' : 'Następny za: '}${minSek(s)}</b><span>${p.ryby ? 'Twoje punkty: ' + p.pkt + ', miejsce ' + p.m : p.trwa ? 'Złów rybę, żeby wystartować.' : 'Start o pełnej godzinie.'}</span></div>` + (p.top.length ? `<h3>${p.trwa ? 'Tabela' : 'Wyniki ostatniego turnieju'}</h3>` + turgLista(p.top) : '') + '<h3>Puchary</h3>';
}
function oknoPolowu() {
  const p = SIEC.polow; if (!SIEC.nick || !p) return '<p>Zaloguj się na ekranie startowym, żeby łowić razem z innymi.</p>'; const zost = Math.ceil(86400 - zegar() % 86400), ok = p.ile >= p.cel;
  return `<p>Jeden cel dnia dla wszystkich graczy. Gdy się zapełni, każdy, kto dołożył choć ${p.min} ryby, dostaje monety.</p><div class="wiersz"><b>${POLOW_OPIS[p.rodz] || ''}</b><div class="post"><s style="width:${ogr(p.ile / p.cel * 100, 0, 100)}%"></s></div><div class="pasek"><span>${ok ? 'Cel zapełniony!' : 'Razem: ' + p.ile + ' z ' + p.cel}</span><span>Nowy cel za ${Math.floor(zost / 3600)} h ${Math.floor(zost % 3600 / 60)} min</span></div></div><div class="wiersz"><b>Twoje ryby: ${p.moje}</b><span>${p.nagr ? 'Nagroda odebrana.' : p.moje < p.min ? 'Dołóż jeszcze ' + (p.min - p.moje) + ', żeby dostać nagrodę.' : 'Masz już udział w nagrodzie.'}</span></div>` + (p.top.length ? '<h3>Najwięcej dołożyli</h3>' + p.top.map(([n, i], j) => `<div class="wiersz"><div class="pasek"><b>${j + 1}. ${n}</b><span>${i}</span></div></div>`).join('') : '');
}
function oknoTropow() {
  const s = tropStan(), ile = tropPoszlak(), dalej = TROPY.progi[ile], zost = Math.ceil(86400 - zegar() % 86400), nast = TROPY.rangi.find(q => s.n < q[0]);
  return `<p>Codziennie trzy zagadki, u każdego te same. Zgadnij, o jaką rybę chodzi, i złów ją. Im mniej poszlak, tym większa nagroda.</p>
<div class="wiersz"><b>${tropRanga()}, rozwiązane tropy: ${s.n}</b><div class="post"><s style="width:${ogr(s.n / (nast ? nast[0] : s.n || 1) * 100, 0, 100)}%"></s></div><div class="pasek"><span>${S.wedki.includes(TROPY.wedka) ? 'Masz już wędkę ' + WEDKI[TROPY.wedka].n + '.' : 'Za ' + TROPY.cel + ' tropów dostaniesz wędkę ' + WEDKI[TROPY.wedka].n + '.'}</span><span>Nowe tropy za ${Math.floor(zost / 3600)} h ${Math.floor(zost % 3600 / 60)} min</span></div></div>
<p>${dalej ? 'Następna poszlaka za ' + (dalej - s.c) + ' ryb.' : 'Masz wszystkie poszlaki.'}</p><div class="siatka tropy">` + TROPY.poziomy.map((p, i) => {
    const f = tropRyba(s.d, i), ok = s.m >> i & 1, l = ['Szukaj: ' + KSZTALT[f.s] + '. Rzadkość: ' + RZADKOSCI[f.r].n.toLowerCase() + '.', 'Miejsce: „' + STREFY[f.z].opis + '”', 'Świadek mówi: „' + f.d + '”', 'To na pewno ' + f.n + '.'];
    return `<div class="poz ${ok ? 'mam' : ''}"><canvas width="300" height="150" data-ryba="${f.id}" ${ok ? '' : 'data-cien="1"'}></canvas><b>${ok ? f.n : p.n}</b>${ok ? '<small>Rozwiązane!</small>' : `<ol>${l.map((q, j) => j < ile ? `<li>${q}</li>` : '<li class="zakryta">Zakryta poszlaka</li>').join('')}</ol><small>Nagroda: ${kasa(tropNagroda(i))} monet</small>`}</div>`; }).join('') + '</div>';
}
// Najbliższy cel pokazywany na ekranie
function cel() {
  if (lowy) return ['Wielkie Łowy: ' + lowy.b.n, (strefa(S.x) === lowy.z ? 'Jest tutaj! Płyń za strzałką i zarzuć obok cienia. ' : 'Płyń na łowisko ' + STREFY[lowy.z].n + '. ') + mmss(lowy.t), lowy.t / LOWY_T, 'mapa'];
  const g = krokFab(); if (g && stanFab(g) >= g.cel) return ['Fabuła: ' + g.n, 'Gotowe! Odbierz nagrodę.', 1];
  let naj = null; for (const w of WYPRAWY) { const q = stanWyp(w); if (!q || q.k >= w.kroki.length) continue; const k = w.kroki[q.k], u = ileWyp(w, q) / k.cel; if (u >= 1) return ['Wyprawa: ' + w.n, 'Krok gotowy. Kliknij!', 1, 1]; if (!naj || u > naj[2]) naj = ['Wyprawa: ' + w.n, opisKroku(k) + ': ' + kasa(ileWyp(w, q)) + ' z ' + kasa(k.cel), u, 1]; }
  if (g && (S.samouczek < 4 || !naj || stanFab(g) / g.cel >= naj[2])) return ['Fabuła: ' + g.n, opisFab(g) + ': ' + stanFab(g) + ' z ' + g.cel, stanFab(g) / g.cel]; return naj;
}

const barwa = (k, o = 0) => k === 'tecza' ? `hsl(${(t * 90 + o) % 360} 90% 68%)` : k;

// ---------- bonusy, kuchnia i wydarzenia ----------
// Trwające wydarzenia: może ich być dowolnie dużo, a ich bonusy się sumują
let wydL = [], nastWyd = 140, ostWyd = '', monetyN = [], skoki = [], nastSkok = 3;
const trwaWyd = id => wydL.find(q => q.id === id), ef = k => wydL.reduce((a, q) => a + (WYDARZENIA[q.id].e[k] || 0), 0) + ((S.danie && DANIA[S.danie.id].e[k]) || 0);
const falaB = k => S.fala * FALA_BONUS[k];
const mnozXp = () => (1 + (pas('xp') + tal('nauka') * 8) / 100) * (1 + ef('xp')) * (1 + falaB('xp'));
// Dobiera najtańsze niezablokowane ryby; najpierw najtrudniejsze wymagania. Zwraca numery w siatce albo null.
function skladniki(id) {
  const l = S.siatka.map((r, i) => [r, i]).filter(q => !q[0].z).sort((a, b) => a[0].v - b[0].v), w = [];
  for (const [n, r, mut] of [...DANIA[id].skl].sort((a, b) => (b[2] ? 9 : b[1]) - (a[2] ? 9 : a[1]))) { const p = l.filter(q => !w.includes(q[1]) && RYBA[q[0].f].r >= r && (!mut || q[0].m)).slice(0, n); if (p.length < n) return null; w.push(...p.map(q => q[1])); }
  return w;
}
const opisSkl = id => DANIA[id].skl.map(([n, r, mut]) => n + ' × ' + (mut ? 'dowolna z mutacją' : r ? RZADKOSCI[r].n.toLowerCase() + (r < RZADKOSCI.length - 1 ? ' lub lepsza' : '') : 'dowolna ryba')).join(', ');
function gotuj(id) {
  if (!Object.hasOwn(DANIA, id)) return; const w = skladniki(id); if (!w) return;
  S.siatka = S.siatka.filter((r, i) => !w.includes(i)); S.danie = { id, t: DANIA[id].czas * (1 + tal('kucharz') * .1) }; S.dania++; dz('zdobycz', 2); toast(DANIA[id].n + ' gotowa: ' + DANIA[id].b + '.', 'dobrze'); osiagniecia();
}
function zacznijWyd(id) { const nowe = { id, t: WYDARZENIA[id].czas, f: 0, nastM: 0 }; wydL = [...wydL.filter(q => q.id !== id), nowe]; ostWyd = id; monetyN = monetyN.filter(m => m.paczka !== (id === 'prezenty')); toast(WYDARZENIA[id].o, id === 'ksiezyc' ? 'zle' : 'dobrze'); if (S.dzwiek) [523, 659, 784, 1047].forEach((f, i) => ton(f, .5, .07, 'triangle', i * .12)); return nowe; }
function wydarzenia(dt) {
  if (S.danie && (S.danie.t -= dt) <= 0) { toast(DANIA[S.danie.id].n + ' przestaje działać.'); S.danie = null; }
  if (wydL.length) { for (const q of wydL) { q.t -= dt; q.f = Math.min(1, Math.min(q.f + dt * .7, Math.max(0, q.t / 2))); if (q.t <= 0 && (q.id === 'monety' || q.id === 'prezenty')) monetyN = monetyN.filter(m => m.paczka !== (q.id === 'prezenty')); } wydL = wydL.filter(q => q.t > 0); if (!wydL.length) nastWyd = los(170, 280); }
  else if (!SIEC.nick && gra && S.zlowione > 7 && (nastWyd -= dt) <= 0) { const l = Object.keys(WYDARZENIA).filter(k => k !== ostWyd && !WYDARZENIA[k].admin); zacznijWyd(l[Math.floor(Math.random() * l.length)]); }
  for (const wyd of wydL.filter(q => q.id === 'monety' || q.id === 'prezenty')) {
    const paczka = wyd.id === 'prezenty', T = zegar(), co = paczka ? 1.1 : .34, j1 = Math.floor(T / co), pole = Math.floor(S.x / 840);
    for (let j = Math.max(wyd.nastM + 1, j1 - Math.ceil(5 / co)); j <= j1; j++) for (let p = pole - 2; p <= pole + 2; p++) { const h = n => ziarno(j, p, n); monetyN.push({ x: (p + h(1)) * 840, y: -430, t0: j * co, v: paczka ? lerp(85, 125, h(2)) : lerp(130, 210, h(2)), o: h(3) * 6, paczka, duza: !paczka && h(4) < .1 }); } wyd.nastM = j1;
    const g = pozGracza();
    for (let i = monetyN.length; i--;) { const m = monetyN[i]; if (m.paczka !== paczka) continue; m.y = -430 + m.v * (T - m.t0); if (Math.abs(m.x - S.x) < (S.tryb === 'lodz' ? 66 : 34) && m.y > g.y - 62) { if (m.paczka && Math.random() < .5) { const l = Object.keys(PRZYNETY).filter(k => PRZYNETY[k].gdzie <= S.dalej), k = l[Math.floor(Math.random() * l.length)]; S.przynety[k] = (S.przynety[k] || 0) + 2; zap('paczka', 0, k); toast('W paczce: 2 × ' + PRZYNETY[k].n + '.', 'dobrze'); } const v = Math.max(1, Math.round(STREFY[strefa(S.x)].baza * (m.paczka ? 1.1 : m.duza ? .8 : .14))); S.kasa += v; zap('moneta', v); wyd.lup = (wyd.lup || 0) + v; bryzg(m.x, m.y, m.duza ? 14 : 5, '#ffc83d', .8); if (S.dzwiek) ton(m.duza ? 1319 : 980 + los(0, 120), .12, .06, 'triangle'); monetyN.splice(i, 1); } else if (m.y > (S.tryb === 'lad' && naLadzie(m.x) ? -50 : 4)) { if (!naLadzie(m.x)) bryzg(m.x, 0, 3); monetyN.splice(i, 1); } }
  }
  // skaczące ryby
  { const kar = trwaWyd('karnawal'), co = kar ? .5 : 4, T = zegar(), j = Math.floor(T / co), u = (T - j * co) / 1.05, pole = Math.floor(kam / 900);
    if (j !== nastSkok) { nastSkok = j; if (u < .9) for (let p = pole - 1; p <= pole + 1; p++) { const h = n => ziarno(j, p, 40 + n); if (h(1) > (kar ? .5 : .25)) continue; const x = (p + h(2)) * 900, l = RYBY.filter(r => r.z === strefa(x) && r.r < 4 && !['krab', 'meduza', 'plaszczka'].includes(r.s)); if (!naLadzie(x - 90) && !naLadzie(x + 90) && l.length) { skoki.push({ x, t: u, f: l[Math.floor(h(3) * l.length)], h: lerp(60, 130, h(4)), d: lerp(34, 58, h(5)), k: h(6) < .5 ? -1 : 1 }); bryzg(x, 0, 7); } } } }
  for (let i = skoki.length; i--;) { const s = skoki[i]; s.x += s.k * 95 * dt; if ((s.t += dt / 1.05) >= 1) { bryzg(s.x, 0, 9); skoki.splice(i, 1); } }
}
// Niebo malują najwyżej cztery najnowsze wydarzenia, żeby gra się nie cięła
function niebWyd(szer, sy) { for (const q of wydL.slice(-4)) nieboWyd(szer, sy, q.f, q.id); }
function nieboWyd(szer, sy, f, id) {
  if (id === 'goraczka') { c.globalAlpha = .38 * f; c.fillStyle = '#ffb52f'; c.fillRect(0, 0, szer, sy + 6); }
  if (id === 'ksiezyc') { c.globalAlpha = .62 * f; c.fillStyle = '#6f1236'; c.fillRect(0, 0, szer, sy + 6); const x = szer * .7, y = sy * (1.15 - .68 * f); c.globalAlpha = .2 * f; owal(c, x, y, 118, 118, '#ff5a4a'); c.globalAlpha = f; owal(c, x, y, 74, 74, '#e8402f'); owal(c, x - 24, y - 18, 15, 13, '#b82a22'); owal(c, x + 22, y + 20, 20, 16, '#b82a22'); owal(c, x + 28, y - 30, 8, 7, '#b82a22'); owal(c, x - 18, y + 34, 9, 7, '#b82a22'); }
  if (id === 'zorza' && BLASK.poziom) { c.globalAlpha = .45 * f; c.fillStyle = '#14204f'; c.fillRect(0, 0, szer, sy + 6); c.globalAlpha = 1; BLASK.zorza({ c, szer, sy, t }, BLASK.poziom > 1 ? ['#4fe0b3', '#8de0ff', '#c89bf5', '#ff8fd0'] : ['#4fe0b3', '#c89bf5'], f * 1.7); } else if (id === 'zorza') { c.globalAlpha = .45 * f; c.fillStyle = '#14204f'; c.fillRect(0, 0, szer, sy + 6); for (let k = 0; k < 4; k++) { c.globalAlpha = .3 * f; c.fillStyle = ['#4fe0b3', '#8de0ff', '#c89bf5', '#ff8fd0'][k]; c.beginPath(); for (let x = 0; x <= szer + 24; x += 24) c.lineTo(x, 34 + k * 30 + Math.sin(x * .008 + t * .5 + k) * 28); for (let x = szer + 24; x >= -24; x -= 24) c.lineTo(x, 118 + k * 30 + Math.sin(x * .008 + t * .5 + k + .7) * 34); c.fill(); } }
  if (id === 'karnawal') { c.globalAlpha = f; const y0 = 104 - 130 * (1 - f); c.strokeStyle = '#fff1d2'; c.lineWidth = 2; for (let j = 0; j < Math.ceil(szer / 260) + 1; j++) { const a = j * 260 - 60; c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo(a + 130, y0 + 76, a + 260, y0); c.stroke(); for (let i = 1; i < 8; i++) { const u = i / 8, x = a + 260 * u, y = y0 + 2 * u * (1 - u) * 76, q = Math.sin(t * 3 + i + j) * 3; wielokat(c, [[x - 10, y], [x + 10, y], [x + q, y + 24]], ['#ff6a4d', '#ffc83d', '#6fd8b8', '#b08fff', '#ff8fd0'][(i + j) % 5]); } } }
  if (WYDARZENIA[id].nieb) { c.save(); WYDARZENIA[id].nieb(c, szer, sy, t, f); c.restore(); }
  c.globalAlpha = 1;
}
function rysujWyd() {
  for (const s of skoki) { const y = 14 - Math.sin(s.t * 3.1416) * s.h; rysujRybe(c, s.f, s.x, y, s.d, t * 2, { lustro: s.k < 0, obrot: (s.t - .5) * 2.1 }); }
  const wyd = trwaWyd('goraczka'); if (wyd) for (let i = 0; i < 22; i++) { const x = kam + ((i * 211) % 1300) - 650, u = Math.sin(t * 3 + i * 1.7); if (u < 0) continue; c.globalAlpha = u * wyd.f; const y = 8 + (i * 37) % 150; wielokat(c, [[x, y - 8 * u], [x + 2.5, y], [x, y + 8 * u], [x - 2.5, y]], '#ffe08a'); wielokat(c, [[x - 8 * u, y], [x, y - 2.5], [x + 8 * u, y], [x, y + 2.5]], '#ffe08a'); } c.globalAlpha = 1;
  for (const m of monetyN) { if (m.paczka) { const k = TECZA[Math.floor(m.o * 1.1) % 7], x = m.x + Math.sin(t * 2 + m.o) * 7; c.fillStyle = '#fff6e8'; c.beginPath(); c.arc(x, m.y - 34, 26, 3.14, 6.29); c.fill(); lamana(c, [[x - 26, m.y - 34], [x, m.y - 8], [x + 26, m.y - 34]], '#ffffff', 1.4); prost(c, x - 15, m.y - 12, 30, 26, 4, k); prost(c, x - 3, m.y - 12, 6, 26, 0, '#fff6e8'); prost(c, x - 15, m.y - 2, 30, 6, 0, '#fff6e8'); continue; } const r = m.duza ? 17 : 10, q = Math.abs(Math.cos(t * 4 + m.o)) * .75 + .25; owal(c, m.x, m.y, r * q, r, '#b87a14'); owal(c, m.x, m.y - 1, r * .88 * q, r * .88, '#ffc83d'); owal(c, m.x, m.y - 1, r * .5 * q, r * .55, '#ffe08a'); }
}

// ---------- Nowa Fala ----------
const mozeFala = () => S.dalej >= TAJNE - 1 && S.kasa >= FALA_KOSZT(S.fala);
function nowaFala() {
  if (!mozeFala() || tur) return; const s = S, n = nowy(), zost = s.wedki.filter(i => !WEDKI[i].cena || WEDKI[i].do);
  for (const k of ['xp', 'poz', 'atlas', 'zguby', 'glask', 'fab', 'muty', 'osi', 'wyp', 'wladcy', 'kompani', 'kompan', 'akwM', 'dzien', 'seriaD', 'tal', 'stroje', 'stroj', 'relikty', 'bestie', 'med', 'nur', 'dania', 'zlowione', 'zarobek', 'dzwiek', 'muzyka', 'szum', 'tik', 'glos', 'prez', 'but', 'perkiX', 'nast', 'mapy', 'ukryj', 'efInni', 'bezHandlu', 'trop', 'skarb', 'listy', 'poczta', 'znaczki']) n[k] = s[k];
  n.fala = s.fala + 1; n.kasa = 1000 * n.fala; n.bonus = true; n.samouczek = 4; n.akwT = Date.now(); n.lodzie = s.lodzie.filter(i => !i || LODZIE[i].lim); n.przynety = { robak: 20 };
  n.siatka = [...s.siatka.filter(q => q.z), ...s.akw].filter(q => RYBA[q.f].r > 4).map(q => ({ ...q, v: Math.min(q.v, 5000), z: true }));
  const w = FALA_WEDKI[n.fala]; n.wedki = [...new Set([0, ...zost, ...(w ? [w] : [])])]; n.wedka = w || [...n.wedki].sort((a, b) => WEDKI[b].szcz - WEDKI[a].szcz)[0];
  for (const i of n.wedki) { if (s.ulep[i]) n.ulep[i] = s.ulep[i]; if (s.runy[i]) n.runy[i] = s.runy[i]; }
  S = n; lowy = null; nastLowy = 120; wydL = []; wladca = lawica = butelka = null; monetyN = []; nastWyd = 60; zwin(); poWczytaniu(); osiagniecia(); wstrzas(1); dz('zdobycz', 5); zapisz(); wynik = { fala: n.fala, w }; otworz('wynikF'); return true;
}

// ---------- nurkowanie ----------
const NW = 2600, ND = 1500; // rozmiar podwodnej mapy
let N = null, przerwaN = 0, wynik = null;
const dnoN = x => ND - 90 + Math.sin(x * .006 + N.z) * 38 + Math.sin(x * .021) * 14;
const maxPow = () => 40 + S.nur.butla * 6 + tal('pluca') * 3;
const wolneN = (x, y, m) => x > 60 && x < NW - 60 && y < dnoN(x) - m && N.skaly.every(s => Math.hypot(s.x - x, s.y - y) > s.r + m);
// Skała pod wodą: zaokrąglona bryła ze światłem z góry, mchem, pęknięciami i kryształami. Kształt wynika z danych skały, więc nie drga
function skalaPod(c, r, skala, jasna, s) {
  const pk = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, q = r.r * r.k[i] * 1.04; return [r.x + Math.cos(a) * q, r.y + Math.sin(a) * q]; });
  const sr = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ksz = dy => { c.beginPath(); c.moveTo(...sr(pk[10], pk[0]).map((v, i) => v + i * dy)); for (let i = 0; i < 11; i++) { const m = sr(pk[i], pk[(i + 1) % 11]); c.quadraticCurveTo(pk[i][0], pk[i][1] + dy, m[0], m[1] + dy); } c.closePath(); };
  const g = c.createLinearGradient(r.x - r.r * .4, r.y - r.r, r.x + r.r * .3, r.y + r.r); g.addColorStop(0, mieszaj(jasna, '#ffffff', .28)); g.addColorStop(.4, jasna); g.addColorStop(1, mieszaj(skala, '#04101c', .45));
  c.fillStyle = g; ksz(0); c.fill(); c.save(); c.clip();
  c.fillStyle = mieszaj(skala, '#04101c', .25); c.globalAlpha = .4; for (const [a, b, d] of r.w) { c.beginPath(); c.ellipse(r.x + a * r.r, r.y + b * r.r, d * r.r * 1.3, d * r.r * .6, -.25, 0, 7); c.fill(); }
  c.globalAlpha = .45; c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = mieszaj(skala, '#04101c', .5); r.w.slice(0, 3).forEach(([a, b, d], i) => { const x = r.x + a * r.r, y = r.y + b * r.r, z = i & 1 ? 1 : -1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + z * r.r * .16, y + r.r * .14); c.lineTo(x + z * r.r * .1, y + r.r * (.24 + d)); c.stroke(); });
  c.globalAlpha = 1; const mech = mieszaj('#4f9a68', s.woda[1], .3); c.lineWidth = r.r * .2; c.strokeStyle = mech; ksz(-r.r * .02); c.save(); c.beginPath(); c.moveTo(r.x - r.r * 1.3, r.y - r.r * 1.3); c.lineTo(r.x + r.r * 1.3, r.y - r.r * 1.3); for (let i = 8; i >= -8; i--) c.lineTo(r.x + i * r.r * .16, r.y - r.r * (i & 1 ? .34 : .5) - Math.abs(i) * r.r * .012); c.closePath(); c.clip(); ksz(0); c.stroke(); c.strokeStyle = mieszaj(mech, '#ffffff', .3); c.lineWidth = r.r * .07; ksz(0); c.stroke(); c.restore();
  c.restore();
  const [a, b] = r.w[4], x = r.x + a * r.r * .7, y = r.y + Math.abs(b) * r.r * .7 + r.r * .12, kr = ['#7fe8e0', '#c79cff', '#ffc85f', '#ff9cc4'][Math.floor(r.r) % 4];
  for (const [dx, h, k] of [[-9, 15, -.35], [0, 24, 0], [9, 17, .35]]) { c.save(); c.translate(x + dx, y); c.rotate(k); c.fillStyle = kr; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-4, -h * .7); c.lineTo(0, -h); c.lineTo(4, -h * .7); c.lineTo(5, 0); c.fill(); c.fillStyle = '#ffffff88'; c.beginPath(); c.moveTo(-4, -h * .7); c.lineTo(0, -h); c.lineTo(0, 0); c.lineTo(-5, 0); c.fill(); c.restore(); }
  BLASK.dodaj(c, () => BLASK.swiec(c, x, y - 10, 46, kr, .3 + .1 * Math.sin(t * 1.6 + r.x)));
}
function zanurz() {
  const z = strefa(S.x), b = STREFY[z].baza, losuj = (m, a, d) => { for (let i = 0; i < 60; i++) { const x = los(90, NW - 90), y = los(a, d); if (wolneN(x, y, m)) return { x, y }; } return null; };
  N = { z, b, x: NW / 2, y: 60, kx: NW / 2, ky: H / Z / 2 - 70, vx: 0, vy: 130, kat: .8, kier: S.kier, pow: maxPow(), max: maxPow(), t: 0, suma: 0, monety: 0, perly: 0, skrzynie: 0, relikt: null, traf: 0, zryw: 0, magnes: 0, tarcza: false, pip: 0, wsk: null, skaly: [], rzeczy: [], wrogi: [], ryby: [], cz: [], napisy: [] };
  for (let i = 0; i < 160 && N.skaly.length < 15; i++) { const r = los(60, 130), x = los(120, NW - 120), y = los(330, ND - 240 - r); if (N.skaly.every(s => Math.hypot(s.x - x, s.y - y) > s.r + r + 110)) N.skaly.push({ x, y, r, k: Array.from({ length: 11 }, (_, j) => los(.86, .96) + (j & 1) * .1), w: Array.from({ length: 5 }, () => [los(-.55, .55), los(-.35, .6), los(.06, .15)]) }); }
  const daj = (t, p, v, r) => p && N.rzeczy.push({ t, x: p.x, y: p.y, v, r, o: los(0, 6) });
  for (let g = 0; g < 9; g++) { const s = losuj(80, 180, 1250); if (!s) continue; const a = los(0, 6.28), q = los(60, 120); for (let i = 0; i < 5; i++) { const x = s.x + Math.cos(a + i * .42) * q, y = s.y + Math.sin(a + i * .42) * q; if (wolneN(x, y, 22)) daj('moneta', { x, y }, b * .25, 26); } }
  for (const s of [...N.skaly].sort((p, q) => q.y - p.y).slice(0, 6)) daj('perla', { x: s.x, y: s.y - s.r - 14 }, b * .9, 28);
  for (let i = 0; i < 3; i++) { const x = NW * (i + .5) / 3 + los(-250, 250); daj('skrzynia', { x, y: dnoN(x) - 18 }, b * 4, 52); }
  for (let i = 0; i < 8; i++) daj('babel', losuj(40, 330, 1300), 8, 34);
  // Bonusy nie dają monet, więc łup dalej mieści się w limicie serwera
  daj('magnes', losuj(50, 350, 900), 12, 34); daj('tarcza', losuj(50, 500, 1200), 0, 34); { const s = N.rzeczy.filter(p => p.t === 'skrzynia')[1]; N.wrak = { x: s.x, k: Math.random() < .5 ? -1 : 1 }; }
  // Węgorz: el to jego zegar, co 4,2 s ładuje się przez sekundę i razi dookoła
  if (z > 0) for (let i = 0; i < (z < 5 ? 2 : 3); i++) { const p = losuj(110, 480, 1250); if (p) N.wrogi.push({ f: WROGI.wegorz, x: p.x, y: p.y, v: i % 2 ? 1 : -1, x0: p.x, o: los(0, 6), r: 26, l: 96, el: los(0, 3) }); }
  for (let i = 0; i < 9; i++) { const p = losuj(60, 380, 1300); if (p) N.wrogi.push({ f: WROGI.meduza, x: p.x, y: p.y, y0: p.y, o: los(0, 6), r: 30, l: 62 }); }
  for (let i = 0; i < (z === 0 ? 0 : z < 5 ? 1 : 2); i++) N.wrogi.push({ f: WROGI.rekin, x: Math.random() < .5 ? 200 : NW - 200, y: los(650, 1200), v: los(0, 1) < .5 ? -1 : 1, o: 0, r: 42, l: 150, zly: 0 });
  const l = RYBY.filter(r => r.z === z && r.r < 4 && r.s !== 'krab'); for (let i = 0; i < 16; i++) N.ryby.push({ f: l[i % l.length], x: los(0, NW), y: los(150, 1300), v: los(20, 60) * (Math.random() < .5 ? -1 : 1), d: los(30, 66), o: los(0, 9) });
  R = { st: 'nurek' }; klaw.l = klaw.p = klaw.g = klaw.d = false; bryzg(S.x, 0, 24); dz('plusk'); document.body.classList.add('podwoda');
}
function zryw() { if (!N || N.zryw > 0 || N.pow < 3) return; N.zryw = .75; N.pow -= 1.5; if (S.dzwiek) ton(300, .2, .06, 'sine', 0, 620); for (let i = 0; i < 8; i++) babelek(N.x, N.y); }
const babelek = (x, y) => { if (N.cz.length < 90) N.cz.push({ x: x + los(-10, 10), y: y + los(-8, 8), r: los(1.5, 5), z: los(.8, 2) }); };
const napisN = (x, y, s, k = '#fff1d2') => N.napisy.push({ x, y, s, k, z: 1.1 });
function koniecNur(ok) {
  const razem = Math.round(N.suma * (ok ? 1 : .5)), rekord = razem > S.nur.rekord; S.kasa += razem; zap('nur', razem, N.z); S.zarobek += razem; if (rekord) S.nur.rekord = razem;
  if (ok && razem > 0) S.nur.ile++; if (N.relikt !== null && !S.relikty.includes(N.relikt)) S.relikty.push(N.relikt);
  wynik = { ok, razem, rekord, monety: N.monety, perly: N.perly, skrzynie: N.skrzynie, relikt: N.relikt }; dodajXp(Math.round((8 + N.monety + N.perly * 5 + N.skrzynie * 14) * (1 + N.z * .5) * mnozXp()));
  N = null; przerwaN = 60; document.body.classList.remove('podwoda'); klaw.l = klaw.p = klaw.g = klaw.d = false; R = { st: 'spokoj', blok: t + .4 }; bryzg(S.x, 0, 20); dz(ok ? 'kasa' : 'zle'); osiagniecia(); zapisz(); otworz('wynik');
}
function nurkuj(dt) {
  N.t += dt; N.pow -= dt; N.zryw = Math.max(0, N.zryw - dt); N.traf = Math.max(0, N.traf - dt); N.magnes = Math.max(0, N.magnes - dt);
  let dx = (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), dy = (klaw.d ? 1 : 0) - (klaw.g ? 1 : 0);
  if (N.wsk) { const ex = N.wsk.x / Z - W / Z / 2 + N.kx - N.x, ey = N.wsk.y / Z - H / Z / 2 + N.ky - N.y, l = Math.hypot(ex, ey); if (l > 16) { dx = ex / l; dy = ey / l; } }
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  const v = 215 * (1 + S.nur.pletwy * .09) * (N.zryw > .3 ? 2.2 : 1), q = Math.min(1, dt * 5); N.vx += (dx * v - N.vx) * q; N.vy += (dy * v - N.vy) * (N.t < .5 ? 0 : q);
  N.x = ogr(N.x + N.vx * dt, 40, NW - 40); N.y = Math.max(0, N.y + N.vy * dt); const g = dnoN(N.x) - 18; if (N.y > g) { N.y = g; N.vy = 0; }
  for (const s of N.skaly) { const ex = N.x - s.x, ey = N.y - s.y, o = Math.hypot(ex, ey) || 1, m = s.r + 15; if (o < m) { N.x = s.x + ex / o * m; N.y = s.y + ey / o * m; } }
  N.plynie = l > .1; if (Math.abs(dx) > .15) N.kier = Math.sign(dx); const ck = N.plynie ? Math.atan2(N.vy, Math.max(40, Math.abs(N.vx))) : .05; N.kat += (ogr(ck, -1.2, 1.2) - N.kat) * Math.min(1, dt * 8);
  if (Math.random() < dt * (N.plynie ? 5 : 2)) babelek(N.x + N.kier * 30, N.y - 6);
  for (const p of N.rzeczy) {
    if (p.znik) continue;
    const o = Math.hypot(p.x - N.x, p.y - N.y); if (p.t === 'moneta' && o < (N.magnes ? 340 : 90)) { p.x += (N.x - p.x) * dt * 5; p.y += (N.y - p.y) * dt * 5; }
    if (p.t === 'skrzynia') { p.otw = ogr((p.otw || 0) + (o < p.r ? dt : -dt), 0, .9); if (p.otw < .9) continue; } else if (o > p.r) continue;
    p.znik = true;
    if (p.t === 'magnes' || p.t === 'tarcza') { const m = p.t === 'magnes'; if (m) N.magnes = p.v; else N.tarcza = true; napisN(p.x, p.y, m ? 'Magnes!' : 'Tarcza!', m ? '#ffb0a0' : '#bff4ff'); if (S.dzwiek) [523, 784, 1047].forEach((f, i) => ton(f, .2, .07, 'triangle', i * .06)); for (let i = 0; i < 12; i++) babelek(p.x, p.y); continue; }
    if (p.t === 'babel') { N.pow = Math.min(N.max, N.pow + p.v); napisN(p.x, p.y, '+' + p.v + ' s', '#9fe8f4'); if (S.dzwiek) ton(420, .25, .08, 'sine', 0, 880); for (let i = 0; i < 9; i++) babelek(p.x, p.y); continue; }
    const w = p.v * (p.t === 'skrzynia' ? los(.8, 1.5) : 1); N.suma += w; N[{ moneta: 'monety', perla: 'perly', skrzynia: 'skrzynie' }[p.t]]++; napisN(p.x, p.y, '+' + kasa(Math.max(1, Math.round(w))), p.t === 'moneta' ? '#ffd97a' : '#fff');
    if (p.t === 'moneta') { if (S.dzwiek) ton(880 + N.monety % 6 * 90, .1, .05, 'triangle'); } else dz(p.t === 'perla' ? 'kasa' : 'zdobycz', 3);
    if (p.t === 'skrzynia' && N.relikt === null && RELIKTY[N.z] && !S.relikty.includes(N.z) && Math.random() < .4) { N.relikt = N.z; toast('Relikt! ' + RELIKTY[N.z][0] + '.', 'dobrze'); }
  }
  for (const w of N.wrogi) {
    if (w.y0 !== undefined) w.y = w.y0 + Math.sin(N.t * .9 + w.o) * 55;
    else if (w.el !== undefined) { w.el = (w.el + dt) % 4.2; w.razi = w.el > 3.5; w.x += w.v * (w.el > 2.5 ? 12 : 60) * dt; if (Math.abs(w.x - w.x0) > 170) w.v = -Math.sign(w.x - w.x0); w.y += Math.cos(N.t * 1.6 + w.o) * 14 * dt; if (w.razi && !w.bylo && S.dzwiek && Math.hypot(w.x - N.x, w.y - N.y) < 520) ton(140, .3, .06, 'sawtooth', 0, 60); w.bylo = w.razi; }
    else { const ex = N.x - w.x, ey = N.y - w.y, o = Math.hypot(ex, ey); w.zly = Math.max(0, w.zly - dt); const goni = o < 330 && !w.zly && N.t > 3; if (goni) { w.v = Math.sign(ex) || 1; w.x += ex / o * 150 * dt; w.y += ey / o * 150 * dt; } else { w.x += w.v * 95 * dt; if (w.x < 140) w.v = 1; if (w.x > NW - 140) w.v = -1; } w.goni = goni; w.y = Math.max(260, w.y); }
    if (!N.traf && Math.hypot(w.x - N.x, w.y - N.y) < (w.razi ? 118 : w.r) + 14) { N.traf = 1.6; const kara = N.tarcza ? 0 : w.f.kara; N.pow -= kara; const o = Math.hypot(N.x - w.x, N.y - w.y) || 1; N.vx = (N.x - w.x) / o * 420; N.vy = (N.y - w.y) / o * 420; w.zly = 4; if (w.v) w.v = N.x > w.x ? -1 : 1; napisN(N.x, N.y - 20, kara ? '-' + kara + ' s' : 'Tarcza pękła!', kara ? '#ff9a86' : '#bff4ff'); N.tarcza = false; wstrzas(.7); dz('zle'); }
  }
  for (const f of N.ryby) { f.x += f.v * dt; if (f.x < -80) f.x = NW + 70; if (f.x > NW + 80) f.x = -70; }
  for (let i = N.cz.length; i--;) { const p = N.cz[i]; p.y -= (40 + p.r * 9) * dt; if ((p.z -= dt) <= 0) N.cz.splice(i, 1); } for (let i = N.napisy.length; i--;) { N.napisy[i].y -= 34 * dt; if ((N.napisy[i].z -= dt) <= 0) N.napisy.splice(i, 1); }
  if (N.pow < 10 && (N.pip -= dt) <= 0) { N.pip = N.pow < 5 ? .5 : 1; if (S.dzwiek) ton(660, .09, .07, 'square'); }
  trzes = Math.max(0, trzes - dt * 2.2); if (N.y < 12 && N.t > 2.5) koniecNur(true); else if (N.pow <= 0) koniecNur(false);
}
// Prąd węgorza: najpierw rosnący krąg ostrzega, potem biją iskry
function rysujPrad(w) {
  const u = (w.el - 2.5), r = w.razi ? 118 : 40 + u * 78; c.save(); c.globalAlpha = w.razi ? .22 : .1 + u * .08; owal(c, w.x, w.y, r, r, '#8fe8ff'); c.globalAlpha = w.razi ? .95 : .55; c.strokeStyle = w.razi ? '#fff6b0' : '#8fe8ff'; c.lineWidth = w.razi ? 3.5 : 2; c.beginPath(); c.arc(w.x, w.y, r, 0, 7); c.stroke();
  if (w.razi) for (let i = 0; i < 7; i++) { const a = i * .9 + Math.floor(t * 14) * 1.7; c.beginPath(); c.moveTo(w.x + Math.cos(a) * 20, w.y + Math.sin(a) * 12); for (let j = 1; j < 5; j++) { const b = a + Math.sin(i * 7 + j * 5 + Math.floor(t * 14)) * .3; c.lineTo(w.x + Math.cos(b) * (20 + j * 24), w.y + Math.sin(b) * (20 + j * 24)); } c.stroke(); } c.restore();
}
// Wrak: przechylony kadłub zapadnięty w piasku, środek świeci z iluminatorów
function rysujWrak(q, s) {
  const y = dnoN(q.x), d = mieszaj('#6a4a30', s.woda[1], .4), e = mieszaj('#8a6440', s.woda[1], .35), f = mieszaj('#2a1c12', s.woda[1], .3); c.save(); c.translate(q.x, y + 26); c.scale(q.k, 1); c.rotate(-.13);
  prost(c, -40, -330, 15, 210, 5, f); prost(c, 84, -262, 13, 150, 5, f); c.save(); c.translate(-32, -290); c.rotate(.12); prost(c, -78, 0, 156, 9, 4, d); wielokat(c, [[-70, 9], [66, 9], [54, 74], [22, 58], [-6, 92], [-34, 62], [-60, 80]], mieszaj('#d8cba8', s.woda[1], .45)); c.restore(); lamana(c, [[-33, -322], [-250, -168]], f, 2.5); lamana(c, [[-33, -322], [90, -256], [236, -150]], f, 2.5);
  wielokat(c, [[-270, -178], [-196, -138], [180, -138], [262, -168], [236, -40], [170, 34], [-176, 34], [-244, -56]], d); wielokat(c, [[-270, -178], [-196, -138], [180, -138], [262, -168], [256, -142], [180, -112], [-200, -112], [-262, -152]], e);
  c.strokeStyle = f; c.lineWidth = 3; for (const h of [-84, -52, -20]) { c.beginPath(); c.moveTo(-248 + (h + 84) * .4, h); c.quadraticCurveTo(0, h + 14, 244 - (h + 84) * .4, h); c.stroke(); } wielokat(c, [[-30, -76], [22, -90], [66, -62], [54, -18], [10, 2], [-36, -20]], f); for (const x of [-26, 10, 44]) prost(c, x, -84, 7, 84, 2, d);
  for (const x of [-176, -118, 124, 182]) { owal(c, x, -70, 16, 16, e); owal(c, x, -70, 11, 11, Math.sin(t * 1.3 + x) > -.75 ? '#ffd98a' : f); } c.restore();
  if (BLASK.poziom) { c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [-176, -118, 124, 182]) { const X = q.x + q.k * (x * .991 + 9), Y = y + 26 - 70 - x * .13, g = c.createRadialGradient(X, Y, 2, X, Y, 60); g.addColorStop(0, '#ffb84f55'); g.addColorStop(1, '#ffb84f00'); c.fillStyle = g; c.fillRect(X - 60, Y - 60, 120, 120); } c.restore(); }
}
function rysujNur() {
  const s = STREFY[N.z], szer = W / Z, wys = H / Z, w2 = szer / 2, h2 = wys / 2, kx = NW > szer ? ogr(N.x, w2, NW - w2) : NW / 2, ky = ogr(N.y, Math.min(h2 - 70, ND / 2), ND - h2), L = kx - w2, P = kx + w2, G = ky - h2, B = ky + h2; N.kx = kx; N.ky = ky;
  const nc = noc(), ciem = (k, m) => nc > .01 ? mieszaj(k, '#060c2a', nc * m) : k; // nocą pod wodą jest ciemno, świeci lampka i skarby
  const woda = u => ciem(mieszaj(s.woda[0], mieszaj(s.woda[1], '#04101c', .25), ogr(u, 0, 1)), .68), wid = (x, y, r) => x > L - r && x < P + r && y > G - r && y < B + r, skala = ciem(mieszaj(s.piach, s.woda[1], .62), .6), jasna = ciem(mieszaj(s.piach, s.woda[1], .36), .55);
  c.setTransform(D * Z, 0, 0, D * Z, 0, 0); let g = c.createLinearGradient(0, 0, 0, wys); g.addColorStop(0, woda(G / 1100)); g.addColorStop(1, woda(B / 1100)); c.fillStyle = g; c.fillRect(0, 0, szer, wys);
  c.save(); c.translate(w2 - kx + (trzes ? Math.sin(t * 71) * trzes * 9 : 0), h2 - ky);
  const bl = BLASK.poziom, eN = bl && { c, L, P, G, B, t, n: noc(), k: woda(1), j: woda(.25), NW, ND, zi: N.z, x: N.x, y: N.y, lampa: S.nur.lampa, rzeczy: N.rzeczy }; if (bl) BLASK.toniePod(eN);
  else if (G < 620) { c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.globalAlpha = .06 * (1 + Math.sin(t * .6 + i * 2)) * (1 - noc() * .7); const x = i * 330 + 60; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 70, 0); c.lineTo(x - 120, 760); c.lineTo(x - 260, 760); c.fill(); } c.globalAlpha = 1; }
  if (G < 10) { const [n1] = niebo(); c.fillStyle = n1; c.beginPath(); c.moveTo(L - 20, -400); for (let x = L - 20; x <= P + 30; x += 16) c.lineTo(x, Math.sin(x * .02 + t * 1.5) * 4 - 6); c.lineTo(P + 30, -400); c.fill(); c.strokeStyle = '#f2fffb'; c.lineWidth = 3; c.beginPath(); for (let x = L - 20; x <= P + 30; x += 16) c.lineTo(x, Math.sin(x * .02 + t * 1.5) * 4 - 6); c.stroke(); rysujLodz(c, S.lodz, NW / 2, -2, S.kier, t, false); rysujLodz(c, S.lodz, NW / 2, -2, S.kier, t, true); }
  for (const f of N.ryby) if (wid(f.x, f.y, 70)) { c.globalAlpha = f.o > 5 ? .35 : .85; rysujRybe(c, f.f, f.x, f.y + Math.sin(t + f.o) * 6, f.d, t + f.o, { cien: f.o > 5 ? '#06202c' : '', lustro: f.v < 0 }); } c.globalAlpha = 1;
  if (N.wrak && wid(N.wrak.x, dnoN(N.wrak.x), 420)) rysujWrak(N.wrak, s);
  // dno i rośliny
  c.fillStyle = jasna; c.beginPath(); c.moveTo(L - 20, ND + 200); for (let x = Math.floor(L / 24) * 24 - 24; x <= P + 24; x += 24) c.lineTo(x, dnoN(x)); c.lineTo(P + 30, ND + 200); c.fill();
  c.lineCap = 'round'; if (B > ND - 280) for (let i = Math.floor(L / 58); i < P / 58; i++) { const x = i * 58 + (i * 7919) % 31, y = dnoN(x) + 6, q = Math.sin(t * 1.1 + i) * 9, h = 34 + (i * 41) % 60; c.strokeStyle = mieszaj(['#3f8a5a', '#ff7d66', '#2c7058', '#c874c4', '#f5b83d'][Math.abs(i) % 5], s.woda[1], .35); c.lineWidth = 6 + Math.abs(i) % 3 * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - q, y - h * .6, x + q, y - h); c.stroke(); }
  for (const r of N.skaly) if (wid(r.x, r.y, r.r + 12)) { const obrys = (m, ox, oy) => { c.beginPath(); for (let i = 0; i <= 11; i++) { const a = i % 11 / 11 * 6.283, q = r.r * r.k[i % 11] * m; c.lineTo(r.x + ox + Math.cos(a) * q, r.y + oy + Math.sin(a) * q); } c.fill(); }; if (bl) skalaPod(c, r, skala, jasna, s); else { c.fillStyle = skala; obrys(1.04, 0, 0); c.save(); c.clip(); c.fillStyle = jasna; obrys(.98, -r.r * .1, -r.r * .3); c.fillStyle = mieszaj(jasna, '#ffffff', .16); obrys(.8, -r.r * .16, -r.r * .62); c.fillStyle = skala; for (const [a, b, d] of r.w) { c.beginPath(); c.ellipse(r.x + a * r.r, r.y + b * r.r, d * r.r * 1.5, d * r.r * .7, -.25, 0, 7); c.fill(); } c.restore(); } c.strokeStyle = mieszaj('#4f9a68', s.woda[1], .3); c.lineWidth = 5; for (let i = -2; i < 3; i++) { const x = r.x + i * r.r * .2, y = r.y - Math.sqrt(Math.max(0, r.r * r.r - (x - r.x) ** 2)) * .97; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + Math.sin(t + i) * 4, y - 10, x + Math.sin(t + i) * 7, y - 16 - (i & 1) * 7); c.stroke(); } }
  for (const p of N.rzeczy) if (wid(p.x, p.y, 60) && !(p.znik && p.t !== 'skrzynia')) {
    const u = Math.sin(t * 2.4 + p.o);
    if (p.t === 'moneta') { const q = Math.abs(Math.cos(t * 2.2 + p.o)) * .75 + .25; owal(c, p.x, p.y, 10 * q, 10, '#b87a14'); owal(c, p.x, p.y - 1, 9 * q, 9, '#ffc83d'); owal(c, p.x, p.y - 1, 5 * q, 5.500, '#ffe08a'); }
    else if (p.t === 'perla') { c.fillStyle = '#d87fa8'; c.beginPath(); c.arc(p.x, p.y + 2, 17, .2, 2.94); c.fill(); c.fillStyle = '#f0a8c8'; c.beginPath(); c.arc(p.x, p.y - 4, 17, 3.34, 6.08); c.fill(); owal(c, p.x, p.y - 1, 7.5, 7.5, '#fff4fa'); owal(c, p.x - 2.5, p.y - 3.5, 2.2, 2.2, '#fff'); if (u > .7) owal(c, p.x + 6, p.y - 8, 2.5, 2.5, '#fff'); }
    else if (p.t === 'babel') { c.strokeStyle = '#d9fbff'; c.lineWidth = 2.5; c.globalAlpha = .3; owal(c, p.x, p.y + u * 6, 23, 23, '#9fe8f4'); c.globalAlpha = 1; c.beginPath(); c.arc(p.x, p.y + u * 6, 23, 0, 7); c.stroke(); owal(c, p.x - 8, p.y - 9 + u * 6, 5, 4, '#fff'); }
    else if (p.t === 'magnes') { c.save(); c.translate(p.x, p.y + u * 5); c.rotate(u * .2); c.lineCap = 'butt'; c.lineWidth = 11; c.strokeStyle = '#ff5f4d'; c.beginPath(); c.arc(0, -2, 14, 3.14, 6.28); c.moveTo(-14, -2); c.lineTo(-14, 9); c.moveTo(14, -2); c.lineTo(14, 9); c.stroke(); prost(c, -19.500, 8, 11, 8, 1, '#f3f6fa'); prost(c, 8.500, 8, 11, 8, 1, '#f3f6fa'); c.lineCap = 'round'; c.restore(); }
    else if (p.t === 'tarcza') { const y = p.y + u * 5; wielokat(c, [[p.x, y - 20], [p.x + 17, y - 13], [p.x + 15, y + 7], [p.x, y + 20], [p.x - 15, y + 7], [p.x - 17, y - 13]], '#e9fbff'); wielokat(c, [[p.x, y - 14], [p.x + 12, y - 9], [p.x + 10, y + 5], [p.x, y + 14], [p.x - 10, y + 5], [p.x - 12, y - 9]], '#4fb8e8'); wielokat(c, [[p.x, y - 14], [p.x, y + 14], [p.x - 10, y + 5], [p.x - 12, y - 9]], '#7fd4f4'); }
    else { const o = p.znik ? 1 : 0; prost(c, p.x - 27, p.y - 10, 54, 30, 4, '#a4683a'); if (o) { prost(c, p.x - 27, p.y - 34, 54, 13, 6, '#7f4d28'); owal(c, p.x, p.y - 9, 22, 4, '#3a2214'); } else { prost(c, p.x - 29, p.y - 23, 58, 17, 8, '#c98951'); prost(c, p.x - 6, p.y - 12, 12, 13, 3, '#ffc83d'); } c.fillStyle = '#7f4d28'; c.fillRect(p.x - 19, p.y - 5, 4, 25); c.fillRect(p.x + 15, p.y - 5, 4, 25); if (p.otw && !o) { c.strokeStyle = '#ffc83d'; c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y - 4, 44, -1.57, -1.57 + p.otw / .9 * 6.283); c.stroke(); } }
  }
  if (bl) BLASK.blaskPod(eN); if (bl && pogoda === 'przyplyw') BLASK.planktonPod(eN, spokojnie); if (bl && pogoda === 'banki') BLASK.bankiPod(eN, spokojnie);
  for (const w of N.wrogi) if (wid(w.x, w.y, 110)) { rysujRybe(c, w.f, w.x, w.y, w.l, t + w.o, { lustro: w.v < 0 }); if (w.goni) { owal(c, w.x, w.y - 58, 13, 13, '#ff6a4d'); prost(c, w.x - 2, w.y - 66, 4, 10, 2, '#fff'); owal(c, w.x, w.y - 52, 2.2, 2.2, '#fff'); } }
  for (const w of N.wrogi) if (w.el > 2.5 && wid(w.x, w.y, 160)) rysujPrad(w);
  for (const p of N.cz) { c.globalAlpha = Math.min(.7, p.z); c.strokeStyle = '#e9fbf6'; c.lineWidth = 1.4; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.stroke(); } c.globalAlpha = 1;
  if (!N.traf || Math.sin(t * 30) > -.3) rysujNurka(c, N.x, N.y, N.kier, N.kat, t, N.plynie);
  if (N.tarcza) { c.globalAlpha = .2; owal(c, N.x, N.y, 58, 46, '#8fe8ff'); c.globalAlpha = .75 + Math.sin(t * 4) * .2; c.strokeStyle = '#d8fbff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(N.x, N.y, 58, 46, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  if (N.magnes) { c.strokeStyle = '#ff8f7d'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = 1 - (t * .9 + i / 3) % 1; c.globalAlpha = (1 - u) * .5 * Math.min(1, N.magnes / 2); c.beginPath(); c.arc(N.x, N.y, 40 + u * 230, 0, 7); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
  const mrok = pogoda === 'zacmienie' ? .5 + ogr((N.y - 200) / 800, 0, 1) * .36 : ogr((N.y - 420) / 800, 0, 1) * (pogoda === 'przyplyw' ? .5 : .82); if (mrok > .02) { const x = N.x - L, y = N.y - G, r = 190 * (1 + S.nur.lampa * .2); g = c.createRadialGradient(x, y, r * .45, x, y, r * 2.1); g.addColorStop(0, '#020a1400'); g.addColorStop(1, '#020a14' + Math.round(mrok * 255).toString(16).padStart(2, '0')); c.fillStyle = g; c.fillRect(0, 0, szer, wys); }
  if (bl) BLASK.koniec({ c, szer, wys, cv, n: noc(), slX: -1, slY: 0, sy: 0, ciemno: 0 });
  c.save(); c.translate(-L, -G); c.textAlign = 'center'; c.font = '800 21px "Baloo 2","Arial Black",sans-serif'; for (const p of N.napisy) { c.globalAlpha = Math.min(1, p.z * 2); c.fillStyle = '#04121a'; c.fillText(p.s, p.x + 1.5, p.y - 20.5); c.fillStyle = p.k; c.fillText(p.s, p.x, p.y - 22); } c.restore(); c.globalAlpha = 1;
  // pasek powietrza
  c.setTransform(D, 0, 0, D, 0, 0); const sz = Math.min(W - 32, 430), x = (W - sz) / 2, gora = W < 760 || H < 560, y = gora ? 66 : H - 150, u = ogr(N.pow / N.max, 0, 1), zle = N.pow < 10;
  prost(c, x, y, sz, 62, 16, '#10333af2'); c.font = '800 17px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'left'; c.fillStyle = zle ? '#ff9a86' : '#fff'; c.fillText('Powietrze: ' + Math.ceil(Math.max(0, N.pow)) + ' s', x + 16, y + 25); c.textAlign = 'right'; c.fillStyle = '#ffd97a'; c.fillText('Łup: ' + kasa(Math.round(N.suma)), x + sz - 16, y + 25);
  prost(c, x + 16, y + 37, sz - 32, 12, 6, '#ffffff2e'); if (u > .01) prost(c, x + 16, y + 37, Math.max(12, (sz - 32) * u), 12, 6, zle ? '#ff6a4d' : '#6fd0ff');
  if (N.pow < 15 && N.y > 200) { const q = Math.sin(t * 8) * 5, a = gora ? y + 74 : y - 62; wielokat(c, [[W / 2, a + q], [W / 2 - 17, a + 22 + q], [W / 2 + 17, a + 22 + q]], '#ff6a4d'); c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Wracaj do łodzi!', W / 2, a + 48); }
}

// ---------- turnieje ----------
let tur = null;
const stawka = (p, k) => zaokr(STREFY[S.dalej].baza * p[k]);
function startTur(i) {
  const p = PUCHARY[i]; if (!p || tur || S.poz < p.poz || !plac(stawka(p, 'wpis'))) return false;
  tur = { i, t: 180, pkt: 0, ryby: 0, nag: stawka(p, 'nag'), r: [...RYWALE].sort(() => Math.random() - .5).slice(0, 3).map(n => ({ n, pkt: 0, cel: los(...p.sila), nast: los(8, 20) })) };
  zamknij(); toast('Start! Masz 3 minuty. Liczy się każda ryba.', 'dobrze'); dz('zdobycz', 2); return true;
}
function punktyTur(v) { if (!tur || tur.t <= 0) return ''; v = Math.round(v); tur.pkt += v; tur.ryby++; return ' Turniej: +' + v + ' pkt.'; }
function turniej(dt) {
  if (!tur) return; const przed = tur.t; tur.t -= dt;
  if (tur.t > 0) for (const r of tur.r) if ((r.nast -= dt) <= 0) { r.nast = los(10, 22); r.pkt += Math.max(5, Math.round(r.cel / 10.5 * los(.4, 1.6))); }
  if (przed > 30 && tur.t <= 30) toast('Ostatnie 30 sekund turnieju!', 'zle');
  if (tur.t <= 0 && ['spokoj', 'czeka'].includes(R.st)) koniecTur();
}
function koniecTur() {
  const l = tabela(), m = l.findIndex(q => q.ja), nag = Math.round(tur.nag * [1, .4, .15, 0][m]); S.kasa += nag; zap('tur', nag, tur.i, m); if (m === 0) S.med[tur.i]++; dodajXp(Math.round([260, 140, 80, 40][m] * (1 + tur.i) * (1 + S.dalej * .3)));
  wynik = { l, m, nag, n: PUCHARY[tur.i].n, ryby: tur.ryby }; tur = null; dz(m < 3 ? 'zdobycz' : 'zle', 4 - m); osiagniecia(); zapisz(); otworz('wynikT');
}
const tabela = () => [{ n: 'Ty', pkt: tur.pkt, ja: true }, ...tur.r].sort((a, b) => b.pkt - a.pkt || (b.ja ? 1 : 0));

// ---------- ruch i interakcje ----------
// ---------- pasażer w łodzi innego gracza ----------
let gosc = 0; // numer kapitana, z którym płynę
const MIEJSCA = [-36, 34, -66];
const zaloga = id => { const l = [...SIEC.inni.values()].filter(q => q.pas === id).map(q => q.id); if (gosc === id) l.push(SIEC.ja); return l.sort((a, b) => a - b); };
const miejsceNr = (id, kto) => MIEJSCA[Math.max(0, zaloga(id).indexOf(kto))] ?? MIEJSCA[2];
function lodzObok() {
  if (S.ukryj || gosc || R.st !== 'spokoj') return null; let b = null;
  for (const q of SIEC.inni.values()) if (q.tryb === 'lodz' && !q.pas && q.st !== 'nurek' && Math.abs(q.px - S.x) < 150 && zaloga(q.id).length < MIEJSCA.length && (strefa(q.px) < TAJNE || otwarte(strefa(q.px))) && (!b || Math.abs(q.px - S.x) < Math.abs(b.px - S.x))) b = q;
  return b;
}
// Głaskanie: zwierzak stoi spokojnie, gdy wydra nie biegnie; serca widzi tylko ten, kto głaszcze
const zwierz = new Map(), serca = []; const ZW_N = { krab: 'kraba', pingwin: 'pingwina', mysz: 'mysz', kot: 'kota', slimak: 'ślimaka', ptaszek: 'ptaszka', salamandra: 'salamandrę', jez: 'jeża', golab: 'gołębia' };
function zwierzak() { if (S.tryb !== 'lad' || R.st !== 'spokoj' || Math.abs(vx) > 40) return null; let q = null; for (const [kl, z] of zwierz) if (z.w === S.wyspa && ZW_N[z.co] && Math.abs(z.x - S.x) < 58 && (!q || Math.abs(z.x - S.x) < Math.abs(q.x - S.x))) q = { ...z, kl }; return q; }
function glaszcz(q) { S.kier = q.x < S.x ? -1 : 1; for (let i = 0; i < 7; i++) serca.push({ kl: q.kl, x: q.x, t0: t + i * .09, s: i }); if (serca.length > 60) serca.splice(0, serca.length - 60); dz('skub'); if (!S.glask.includes(q.co)) { S.glask.push(q.co); toast('Nowy zwierzak w albumie: ' + ALBUM_ZW[q.co][0] + '.', 'dobrze', 4000); } }
function rysujSerca(c) { for (let i = serca.length - 1; i >= 0; i--) { const q = serca[i], u = (t - q.t0) / 1.3; if (u > 1 || u < -2) { serca.splice(i, 1); continue; } if (u < 0) continue; const x = q.x + Math.sin(q.s * 2.4 + u * 5) * (9 + u * 13), y = -72 - u * 62, r = 5.5 * Math.min(1, u * 6); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.translate(x, y); for (const s of [-1, 1]) owal(c, s * r * .48, -r * .2, r * .62, r * .62, q.s % 2 ? '#ff7f9f' : '#ffb0c4'); wielokat(c, [[-r * 1.02, r * .08], [r * 1.02, r * .08], [0, r * 1.25]], q.s % 2 ? '#ff7f9f' : '#ffb0c4'); c.restore(); } }
function bliskie() {
  if (gosc) return { t: 'wyjdz', e: 'Wyjdź do swojej łodzi' }; const b = bliskieSwoje(), q = lodzObok();
  return q && (!b || b.t === 'nurkuj' || (b.t === 'wsiadz' && Math.abs(q.px - S.x) < Math.abs(S.lodzX - S.x))) ? { t: 'dosiadz', id: q.id, e: 'Wsiądź do: ' + q.nick } : b || (z => z && { t: 'glask', z, e: 'Pogłaszcz ' + ZW_N[z.co] })(zwierzak());
}
// Trzyma pasażera przy kapitanie; gdy kapitan zniknie albo wyjdzie na ląd, wraca własna łódź
function zKapitanem(d) {
  const k = SIEC.inni.get(gosc); if (S.tryb === 'lad') { gosc = 0; return; }
  if (!k || k.tryb !== 'lodz' || k.pas || S.ukryj || (strefa(k.px) >= TAJNE && !otwarte(strefa(k.px)))) { gosc = 0; vx = 0; S.x = S.lodzX = ogr(S.x, ...morze(S.x)); toast('Wracasz do swojej łodzi.'); return; }
  vx = 0; S.x = S.lodzX = k.px + miejsceNr(gosc, SIEC.ja); if (d) S.kier = d; if (R.st === 'czeka' && Math.abs(R.x - S.x) > 480) { zwin(); toast('Łódź odpłynęła za daleko od spławika.'); }
}
// ---------- Poczta Wydry: co 10 minut każda zwykła wyspa ma jedną paczkę; adres liczy też serwer ----------
const POCZTA = { co: 600, ekspres: 90 };
const pocztaX = i => { const w = WYSPY[i], l = [w.x0 + 70, ...w.st.map(q => q[1]), w.x1 - 70].sort((a, b) => a - b); let x = l[0], naj = 0; for (let j = 1; j < l.length; j++) { const m = (l[j] + l[j - 1]) / 2 + 12; if (l[j] - l[j - 1] > naj && !(i === 0 && Math.abs(m - OGNISKO) < 170)) { naj = l[j] - l[j - 1]; x = m; } } return x; };
const pocztaCel = (d, i, m) => { const c = Math.floor(ziarno(d, i, 881) * m); return c >= i ? c + 1 : c; };
const pocztaNag = (i, c) => Math.round(STREFY[Math.max(i, c)].baza * (4 + 2 * Math.abs(i - c)));
function pocztaTu() {
  const i = S.wyspa, p = S.poczta, d = Math.floor(zegar() / POCZTA.co), m = Math.min(S.dalej, TAJNE - 1); if (S.tryb !== 'lad' || i >= TAJNE || Math.abs(S.x - pocztaX(i)) > 44) return null;
  if (p.p) return p.p.c === i ? { t: 'oddaj', e: 'Oddaj paczkę' } : null;
  return m > 0 && i <= m && !(p.d === d && p.m >> i & 1) ? { t: 'nadaj', d, i, m, c: pocztaCel(d, i, m), e: 'Weź paczkę: ' + WYSPY[pocztaCel(d, i, m)].n } : null;
}
function pocztaZrob(b) {
  const p = S.poczta;
  if (b.t === 'nadaj') { if (p.d !== b.d) { p.d = b.d; p.m = 0; } p.m |= 1 << b.i; p.p = { d: b.d, i: b.i, c: b.c, t: zegar() }; zap('nadaj', 0, b.d, b.i, b.m); toast('Paczka na wyspę ' + WYSPY[b.c].n + '. W półtorej minuty dostaniesz premię!', 'dobrze', 5000); zapisz(); return; }
  const q = p.p, szybko = zegar() - q.t <= POCZTA.ekspres, v = Math.round(pocztaNag(q.i, q.c) * (szybko ? 1.5 : 1)); p.p = null; p.n++; for (const i of szybko ? [q.c * 2, q.c * 2 + 1] : [q.c * 2]) if (!S.znaczki.includes(i)) { S.znaczki.push(i); toast('Nowy znaczek w albumie: ' + ZNACZKI[i][0] + '.', 'dobrze', 5000); } S.kasa += v; zap('dorecz', v, q.d, q.i); dz('kasa'); for (const w of WYPRAWY) { const st = stanWyp(w), k = st && w.kroki[st.k]; if (k && k.t === 'dostawa' && st.ile < k.cel && ++st.ile >= k.cel) toast('Wyprawa: ' + w.n + '. Krok gotowy!', 'dobrze'); } bryzg(S.x, -70, 16, '#ffd86f');
  toast((szybko ? 'Ekspres! Paczka doręczona: +' : 'Paczka doręczona: +') + kasa(v) + ' monet.', 'dobrze', 5000); zapisz();
}
// Wieziona paczka; dopóki liczy się ekspres, świeci na złoto
function rysujPaczke(c, x, y, t, szybko) {
  c.save(); c.translate(x, y + Math.sin(t * 2.6) * .8); c.rotate(Math.sin(t * 1.9) * .05); if (szybko) { const m = c.globalAlpha; c.globalAlpha = m * (.22 + .1 * Math.sin(t * 5)); owal(c, 0, -9, 25, 22, '#ffd24f'); c.globalAlpha = m; }
  prost(c, -13, -19, 26, 20, 2.5, '#c8925a'); prost(c, -13, -19, 26, 5, 2, '#dba86c'); prost(c, -2.5, -19, 5, 20, 0, '#5f8fb8'); prost(c, -13, -10, 26, 4, 0, '#5f8fb8'); prost(c, 5, -17, 6, 6, 1, '#d8483f'); c.restore();
}
function rysujSkrzynke(c, i, t, cn) {
  const p = S.poczta, x = pocztaX(i), y = -51, moja = p.p && p.p.c === i, d = Math.floor(zegar() / POCZTA.co), jest = !p.p && S.dalej > 0 && i <= S.dalej && !(p.d === d && p.m >> i & 1);
  prost(c, x - 4, y - 38, 8, 40, 1, cn('#5a4038')); prost(c, x - 20, y - 74, 40, 38, [20, 20, 4, 4], cn('#d8483f')); prost(c, x - 13, y - 59, 26, 5, 2, cn('#5a1f20'));
  c.save(); c.translate(x + 20, y - 46); c.rotate(jest || moja ? 0 : 1.5); prost(c, -1, -24, 3, 24, 1, cn('#ffd24f')); prost(c, -1, -24, 13, 9, 1, cn('#ffd24f')); c.restore();
  if (jest || moja) { const h = y - 100 + Math.sin(t * 2.6) * 4; if (moja) { wielokat(c, [[x - 12, h - 4], [x + 12, h - 4], [x, h + 12]], '#ffd24f'); } else koperta21(c, x, h, 28, Math.sin(t * 1.8) * .1); }
}
function bliskieSwoje() {
  if (R.st !== 'spokoj') return null;
  if (S.tryb === 'lodz' && S.skarb && Math.abs(S.x - skarbX()) < 75) return { t: 'skarb', e: 'Wyłów skarb' };
  if (S.tryb === 'lodz') { for (let i = 0; i < WYSPY.length; i++) for (const p of konce(i)) if (Math.abs(S.x - p) < 85) return { t: 'wysiadz', i, p, e: 'Wysiądź: ' + WYSPY[i].n }; { const q = !gosc && S.wiec.find(w => Math.abs(w.x - S.x) < 75); if (q && wiecRyb(q)) return { t: 'wiec', nr: q.nr, e: 'Wyciągnij więcierz, ryby: ' + wiecRyb(q) }; } if (!gosc && przyZolwicy()) return { t: 'zolw', e: 'Zawołaj Żółwicę' }; if (przyTargu() && Math.abs(vx) < 200) return { t: 'targ', s: 'rynek', e: 'Zajrzyj na Targ' }; return !tur && !przerwaN && S.zlowione > 4 && Math.abs(vx) < 120 && !naLadzie(S.x) ? { t: 'nurkuj', e: 'Nurkuj po skarby' } : null; }
  const pl = pocztaTu(); if (pl) return pl;
  const s = WYSPY[S.wyspa].st.find(q => Math.abs(q[1] - S.x) < 62); if (s) return { t: 'stacja', s: s[0], e: STACJE[s[0]].e };
  if (S.wyspa === 0 && ogien() > .3 && Math.abs(S.x - OGNISKO) < 110 && gest() !== 'pianka') return { t: 'ognisko', e: 'Usiądź przy ognisku' };
  if (Math.abs(S.x - S.lodzX) < 125) return { t: 'wsiadz', e: 'Wsiądź do łodzi' }; return null;
}
function uzyj() {
  if (R.st === 'nurek') { zryw(); return; }
  if (!gra || panel) return; const b = bliskie(); if (!b) return; dz('klik');
  if (b.t === 'nurkuj') zanurz();
  else if (b.t === 'wiec') wyciagnijWiec(b.nr);
  else if (b.t === 'glask') glaszcz(b.z);
  else if (b.t === 'nadaj' || b.t === 'oddaj') pocztaZrob(b);
  else if (b.t === 'zolw') zawolajZolwice();
  else if (b.t === 'skarb') wylowSkarb();
  else if (b.t === 'ognisko') { S.kier = S.x < OGNISKO ? 1 : -1; if (Math.abs(S.x - OGNISKO) < 58) S.x = OGNISKO - S.kier * 58; gestW = null; zrobGest('pianka'); }
  else if (b.t === 'dosiadz') { gosc = b.id; S.tryb = 'lodz'; vx = 0; const k = SIEC.inni.get(b.id); if (k) S.x = S.lodzX = k.px; bryzg(S.x, 0, 8); toast('Płyniesz z: ' + (k ? k.nick : '') + '. Możesz łowić!', 'dobrze'); }
  else if (b.t === 'wyjdz') { gosc = 0; vx = 0; S.x = S.lodzX = ogr(S.x, ...morze(S.x)); bryzg(S.x, 0, 8); }
  else if (b.t === 'wsiadz') { S.tryb = 'lodz'; S.x = S.lodzX; vx = 0; bryzg(S.x, 0, 8); if (S.samouczek === 3) S.samouczek = 4; }
  else if (b.t === 'wysiadz') { S.tryb = 'lad'; S.wyspa = b.i; S.lodzX = b.p; const [q, w] = zakres(b.i); S.x = Math.abs(b.p - q) < Math.abs(b.p - w) ? q + 12 : w - 12; vx = 0; zapisz(); }
  else otworz(b.s === 'mistrz' ? 'wyprawy' : b.s);
}
function ruch(dt) {
  const d = (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), moze = R.st === 'spokoj' && !panel && gra;
  if (gosc) zKapitanem(moze ? d : 0);
  else if (S.tryb === 'lad') { vx = moze ? d * 200 : 0; if (vx) S.kier = d; const [a, b] = zakres(S.wyspa); S.x = ogr(S.x + vx * dt, a, b); }
  else { const m = LODZIE[S.lodz].v * (1 + tal('zeglarz') * .08); vx += ((moze ? d * m : 0) - vx) * Math.min(1, dt * 1.7); if (moze && d) S.kier = d; S.x = ogr(S.x + vx * dt, ...morze(S.x)); S.lodzX = S.x; if (Math.abs(vx) > 80 && Math.random() < dt * 24) bryzg(S.x - Math.sign(vx) * 66, 2, LODZIE[S.lodz].fx ? 3 : 1, barwa(LODZIE[S.lodz].fx || '#e9fbf6'), .6); }
  const s = strefa(S.x); if (s !== ostStrefa) { if (ostStrefa >= 0) toast('Wpływasz na łowisko: ' + STREFY[s].n); ostStrefa = s; if (s > S.dalej && s < TAJNE) { S.dalej = s; const q = krokFab(); if (q && q.t === 'plyn' && s >= q.z) toast('Rozdział gotowy. Zajrzyj do Zleceń!', 'dobrze'); zapisz(); } }
}
function swiatCzastek(dt) { for (let i = czastki.length; i--;) { const p = czastki[i]; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if ((p.z -= dt) <= 0) czastki.splice(i, 1); } }
function swiat(dt) {
  S.czas = SIEC.nick ? zegar() / 20 % 24 : (S.czas + dt / 20) % 24;
  const stala = STREFY[strefa(S.x)].pog; if (stala) { pogoda = stala; nastPog = 1; }
  else if (!SIEC.nick && (nastPog -= dt) <= 0) { pogoda = losWaga(Object.entries(POGODY).filter(e => e[0] !== pogoda).map(e => [e[0], e[1].waga])); nastPog = los(80, 160); toast('Zmiana pogody: ' + POGODY[pogoda].n.toLowerCase() + '.'); }
  mgla += ((pogoda === 'mgla' ? .55 : strefa(kam) === 2 ? .2 : 0) - mgla) * dt * .5; ciemno += ((lowy && strefa(kam) === lowy.z ? .5 : pogoda === 'burza' ? .4 : pogoda === 'deszcz' ? .22 : pogoda === 'chmury' ? .1 : pogoda === 'mgla' || pogoda === 'snieg' ? .25 : pogoda === 'zacmienie' ? .5 : pogoda === 'przyplyw' ? .16 : pogoda === 'meteory' ? .06 : 0) - ciemno) * dt * .5; biel += ((pogoda === 'snieg' ? 1 : 0) - biel) * dt * .22;
  const sek = Math.floor(zegar()); if (sek !== ostGrzmot && (ostGrzmot = sek) && pogoda === 'burza' && ziarno(sek, 5) < .09) { blysk = spokojnie ? 0 : 1; if (S.dzwiek) ton(70, 1.6, .16, 'sawtooth', .3, 28); } blysk = Math.max(0, blysk - dt * 3);
  wspolne();
  trzes = Math.max(0, trzes - dt * 2.2); { const c2 = S.x - S.kier * (S.tryb === 'lodz' ? 30 : 46); komX += (c2 - komX) * Math.min(1, dt * (S.tryb === 'lodz' ? 30 : 5)); if (Math.abs(c2 - komX) > 500) komX = c2; }
  lowyKrok(dt); if (SIEC.nick) { if (wladca) wladca.t -= dt; } else if (gra && S.zlowione > 4) { if (wladca) { if (R.wl === undefined && (wladca.t -= dt) <= 0) { wladca = null; nastWl = los(120, 200); toast('Władca łowiska odpłynął.'); } } else if (R.st !== 'hol' && (nastWl -= dt) <= 0) { nastWl = 12; for (let i = 0; i < 14; i++) { const x = S.x + los(-800, 800), [a, b] = morze(S.x); if (x > a + 150 && x < b - 100 && !naLadzie(x - 160) && !naLadzie(x + 160) && strefa(x) === strefa(S.x)) { wladca = { x, z: strefa(x), t: 200 }; wstrzas(.6); if (S.dzwiek) ton(58, 1.4, .2, 'sawtooth', 0, 40); toast('Wielki cień w pobliżu! Zarzuć wędkę obok niego.', 'zle'); break; } } } }
  if (butelka && ((S.tryb === 'lodz' && Math.abs(S.x - butelka.x) < 60) || (R.st === 'czeka' && Math.abs(R.x - butelka.x) < 28))) { const v = Math.round(STREFY[strefa(butelka.x)].baza * los(2, 5)); S.but = [butelka.nr, ...S.but].slice(0, 12); S.kasa += v; zap('butelka', v, strefa(butelka.x)); toast('Butelka z monetami: ' + kasa(v) + '!', 'dobrze'); dz('kasa'); bryzg(butelka.x, 0, 10, '#ffc83d'); const nl = LISTY.findIndex((q, i) => !S.listy.includes(i)); if (nl >= 0 && ziarno(butelka.nr, 881, 3) < .34) { S.listy.push(nl); toast('W butelce był list: ' + LISTY[nl][0] + '. Przeczytaj go w Atlasie.', 'dobrze', 6000); } butelka = null; }
  swiatCzastek(dt);
  if (czastki.length > 260) czastki.splice(0, 60);
}
let skrzynia = null, pamS = {}; // skrzynia: wyłowiony skarb wynurza się na chwilę
const skarbX = () => { if (!S.skarb) return 0; if (pamS.nr !== S.skarb.nr) pamS = { nr: S.skarb.nr, x: miejsceW(S.skarb.z, S.skarb.nr, 80) }; return pamS.x; };
function wylowSkarb() {
  const q = S.skarb; if (!q) return; const x = skarbX(), v = Math.round(STREFY[q.z].baza * lerp(SKARB.min, SKARB.max, ziarno(q.nr, 772, 5)));
  for (const w of WYPRAWY) { const p = stanWyp(w), k = p && w.kroki[p.k]; if (k && k.t === 'skarb' && p.ile < k.cel && ++p.ile >= k.cel) toast('Wyprawa: ' + w.n + '. Krok gotowy!', 'dobrze'); }
  S.skarb = null; S.kasa += v; zap('wykop', v, q.nr, q.z); skrzynia = { x, od: t }; bryzg(x, 0, 40, '#ffd86f', 1.8); wstrzas(.4); dz('zdobycz', 3); toast('Skarb wyłowiony: ' + kasa(v) + ' monet!', 'dobrze', 5000); zapisz();
}
function rysujSkarb(L, P) {
  if (skrzynia) { const u = (t - skrzynia.od) / 2.6; if (u >= 1 || u < 0) skrzynia = null; else { const x = skrzynia.x, y = fala(x) + 40 - Math.min(1, u * 2.5) * 92 + Math.sin(t * 3) * 3, o = Math.min(1, Math.max(0, (u - .3) * 5)); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 5); c.save(); c.globalAlpha *= .5 * o; owal(c, x, y - 8, 84, 74, '#ffe08f'); c.restore(); for (let i = 0; i < 9; i++) { const a = -2.8 + i * .31, d = o * (40 + (t * 90 + i * 37) % 70); owal(c, x + Math.cos(a) * d, y - 12 + Math.sin(a) * d, 5, 5, i % 2 ? '#ffd24f' : '#fff4c0'); } prost(c, x - 30, y - 8, 60, 32, 5, '#9c5f34'); prost(c, x - 30, y + 4, 60, 5, 0, '#e8b03a'); c.save(); c.translate(x - 30, y - 8); c.rotate(-o * .9); prost(c, 0, -17, 60, 17, 7, '#b8763f'); prost(c, 25, -17, 10, 17, 2, '#e8b03a'); c.restore(); prost(c, x - 6, y - 6, 12, 13, 3, '#ffd24f'); c.restore(); } }
  if (!S.skarb || R.st === 'nurek') return; const x = skarbX(); if (!x) return;
  if (x > L - 40 && x < P + 40) { const y = fala(x), k = Math.sin(t * 1.7) * .13; c.save(); c.globalAlpha = .22 + .1 * Math.sin(t * 3); owal(c, x, y, 58, 20, '#ffd86f'); c.globalAlpha = 1; c.translate(x, y); c.rotate(k); prost(c, -2, -74, 4, 66, 2, '#8a5a34'); wielokat(c, [[2, -74], [38 + Math.sin(t * 4) * 4, -63], [2, -50]], '#e84f4f'); lamana(c, [[9, -67], [19, -57]], '#fff4d8', 3); lamana(c, [[19, -67], [9, -57]], '#fff4d8', 3); owal(c, 0, -2, 19, 14, '#ffc83d'); prost(c, -19, -5, 38, 6, 2, '#fff4d8'); c.restore(); }
  else { const s = x > P ? 1 : -1, X = s > 0 ? P - 62 : L + 62, y = (W < 900 ? -72 : -232) + Math.sin(t * 3) * 4; // na telefonie niżej, bo górę zajmują przyciski i komunikaty
    owal(c, X, y, 24, 24, '#10333ae0'); wielokat(c, [[X + s * 14, y], [X - s * 7, y - 12], [X - s * 7, y + 12]], '#ffc83d'); c.font = '800 14px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#10333a'; c.strokeText('Skarb', X, y + 40); c.fillStyle = '#ffe08f'; c.fillText('Skarb', X, y + 40); }
}
// Ławica i butelka na każdym łowisku: numer pory i łowiska daje miejsce, więc każdy ma je tam, gdzie inni
const LAW_T = 120, BUT_T = 100, pamW = {};
function wspolne() {
  const T = zegar(), z = strefa(S.x), pora = (co, okres, trwa, m) => { const q = T + z * 37 + co * 11, k = Math.floor(q / okres), u = q - k * okres; if (u >= trwa) return null; const nr = (k * 19 + z) * 2 + co; if (!pamW[co] || pamW[co].nr !== nr) pamW[co] = { nr, x: miejsceW(z, nr, m) }; return pamW[co].x ? { ...pamW[co], t: trwa - u } : null; };
  lawica = pora(0, LAW_T, 75, 130); if (lawica && gra && !N && ostLaw !== lawica.nr) { ostLaw = lawica.nr; toast('Na łowisku kotłuje się ławica! Płyń w ' + (lawica.x < S.x ? 'lewo.' : 'prawo.'), 'dobrze'); }
  butelka = pora(1, BUT_T, 85, 60); if (butelka && S.but.includes(butelka.nr)) butelka = null;
  // Cienie ryb pływają w tę i z powrotem wokół stałych miejsc
  cienie.length = 0; for (let i = Math.floor((kam - 1100) / 137); i <= (kam + 1100) / 137; i++) { const f = cienR(i); if (!f) continue; const a = T * f.w + f.o; f.x = f.x0 + Math.sin(a) * f.a; f.v = Math.cos(a); cienie.push(f); }
}
const pamC = new Map();
function cienR(i) {
  if (!pamC.has(i)) { const h = n => ziarno(i, n, 77), x0 = i * 137 + 68, l = RYBY.filter(r => r.z === strefa(x0) && r.r < 4 && r.s !== 'krab'), a = lerp(70, 210, h(1)); pamC.set(i, l.length ? { x0, x: x0, a, w: lerp(14, 46, h(2)) / a, g: lerp(.2, .85, h(3)), d: lerp(26, 62, h(4)), o: h(5) * 9, f: l[Math.floor(h(6) * l.length)], v: 1 } : null); }
  return pamC.get(i);
}

function krok(dt) {
  if (R.st === 'nurek') { nurkuj(dt); return; }
  swiat(dt); ruch(dt); turniej(dt); wydarzenia(dt); ruchEfektow(dt); ruchGestow(dt); przerwaN = Math.max(0, przerwaN - dt);
  if (R.st === 'laduj') { R.f += dt; R.sila = (1 - Math.cos(R.f * 2.6)) / 2; }
  else if (R.st === 'lot') { if ((R.f += dt / .7) >= 1) wyladuj(); }
  else if (R.st === 'czeka') { R.f += dt; R.skub = Math.max(0, R.skub - dt); if (R.f > R.nast && R.f < R.ile - .9) { R.skub = .3; R.nast = R.f + los(.9, 2.4); dz('skub'); } if (R.f >= R.ile) { R.st = 'branie'; R.f = 0; dz('branie'); bryzg(R.x, 0, 12); } }
  else if (R.st === 'branie') { if ((R.f += dt) > 1.25) { toast('Ryba zeszła z haczyka. Czekaj na następną.'); planuj(); } }
  else if (R.st === 'hol') hol(dt);
  let cel = S.x + S.kier * 40; if (['czeka', 'branie', 'hol'].includes(R.st)) cel = (S.x + R.x) / 2 + S.kier * 20; if (R.st === 'lot') cel = lerp(S.x, (S.x + R.cel) / 2, R.f);
  if (!gra) cel = S.x - obokPanelu(); kam += (cel - kam) * Math.min(1, dt * (S.tryb === 'lodz' && R.st === 'spokoj' ? 6 : 3.5));
  if ((brudny += dt) > 8 && gra) zapisz();
}

// ---------- obraz ----------
const ZORZE = { 3: ['#4fe0b3', '#8de0ff', '#c89bf5'], 8: ['#8f7fff', '#ff8fe0', '#4fe0d8'], 18: ['#c89bf5', '#6f8fff'], 23: ['#7fffe0', '#8f9fff', '#ff9fe0'], 24: ['#ffd8a0', '#ff9fc8', '#a8b8ff'] };
const NIEBO = [[0, '#0c1738', '#2a3f6b'], [5, '#1f2c5a', '#7b5f86'], [6.5, '#5a7fae', '#ffb58a'], [9, '#5fc0d8', '#d9f2e4'], [16, '#54b3d3', '#ffeebc'], [19, '#6a6aa8', '#ff9a6e'], [20.5, '#27305f', '#a7597a'], [22, '#0c1738', '#2a3f6b'], [24, '#0c1738', '#2a3f6b']];
function niebo() { const h = godz(); let i = 0; while (h >= NIEBO[i + 1][0] && i < NIEBO.length - 2) i++; const a = NIEBO[i], b = NIEBO[i + 1], u = (h - a[0]) / (b[0] - a[0]); return [mieszaj(a[1], b[1], u), mieszaj(a[2], b[2], u)]; }
// Gdy klatki trwają za długo, obniża rozdzielczość rysowania (najniżej do 55%)
// Jeśli po powrocie efektów gra od razu znowu zwalnia, efekty już nie wracają (inaczej zacinałaby się w kółko)
let jakosc = 1, sredni = 16, wolnych = 0, stala = false, szybkich = 0, czekaj = 15, odPodn = 99;
// Obraz: auto schodzi najwyżej do zwykłej ostrości ekranu (nigdy niżej) i sam wraca, gdy gra znów działa płynnie
const OBRAZY = { auto: 'automatyczny', ostry: 'zawsze ostry', szybki: 'szybki (mniej ostry)' };
let obraz = 'auto'; try { const q = localStorage.getItem('splawik-obraz'); if (Object.hasOwn(OBRAZY, q)) obraz = q; } catch { /* bez pamięci przeglądarki */ }
// Ziemniak: im dalej suwak, tym prostszy rysunek. Obraz zostaje ostry. Zapamiętuje go urządzenie, a nie konto.
let ziemniak = 0; try { ziemniak = ogr(Math.round(+localStorage.getItem('splawik-ziemniak')) || 0, 0, 100); } catch { /* bez pamięci przeglądarki */ }
const gestosc = () => Math.min(2, devicePixelRatio || 1), jest = q => ziemniak < q; // jest(60): rzecz znika od 60% ziemniaka
const ZIEMNIAKI = [[0, 'pełna grafika'], [5, 'lekko gotowany'], [15, 'bez shaderów i odbić'], [30, 'bez ozdób'], [45, 'bez efektów'], [60, 'bez roślin i chmur'], [75, 'bez gór i drzew'], [90, 'surowy ziemniak']], ziemN = () => ZIEMNIAKI.findLast(q => ziemniak >= q[0])[1];
function ustawZiemniaka(v) { ziemniak = v; BLASK.ziemniak = v; wolnych = szybkich = 0; jakosc = obraz === 'szybki' ? .7 : 1; try { localStorage.setItem('splawik-ziemniak', v); } catch { /* jak wyżej */ } rozmiar(); }
function ustawObraz(o) { obraz = o; jakosc = o === 'szybki' ? .7 : 1; wolnych = szybkich = 0; try { localStorage.setItem('splawik-obraz', o); } catch { /* jak wyżej */ } rozmiar(); }
function pilnujPlynnosci(ms) {
  if (ms > 250 || document.hidden || stala || obraz !== 'auto') { wolnych = szybkich = 0; return; }
  const min = Math.min(1, 1 / gestosc()); sredni += (ms - sredni) * .05; odPodn += ms / 1000;
  wolnych = sredni > 24 ? wolnych + 1 : 0; szybkich = sredni < 19 ? szybkich + ms / 1000 : 0;
  if (wolnych > 90 && BLASK.zwolnij()) { if (odPodn < 20) czekaj = Infinity; wolnych = szybkich = 0; sredni = 16; odPodn = 0; return; }
  if (wolnych > 90 && jakosc > min) { if (odPodn < 20) czekaj = Infinity; jakosc = Math.max(min, jakosc * .8); wolnych = 0; sredni = 16; rozmiar(); }
  else if (szybkich > czekaj && jakosc < 1) { jakosc = Math.min(1, jakosc / .8); szybkich = odPodn = 0; rozmiar(); }
  else if (szybkich > czekaj && BLASK.przyspiesz()) szybkich = odPodn = 0; // po chwilowym przycięciu efekty wracają
}
function rozmiar() { W = innerWidth; H = innerHeight; D = gestosc() * jakosc; cv.width = Math.round(W * D); cv.height = Math.round(H * D); Z = Math.max(H / 700, .62); if (W / Z < 560) Z = Math.max(.6, W / 560); if (W <= 760 && H > W) Z = Math.max(.6, W / 460); else if (H <= 560) Z = Math.max(Z, .74); } // na telefonie bliżej wydry
function rysuj() {
  if (R.st === 'nurek') { rysujNur(); return; }
  const n = noc(), sy = H * .5 / Z, w2 = W / Z / 2, L = kam - w2 - 20, P = kam + w2 + 20, zi = strefa(kam), s = STREFY[zi], dol = H / Z - sy + 10;
  let u = 0, s2 = s; if (zi < TAJNE - 1 && kam > s.do - 400) { s2 = STREFY[zi + 1]; u = (kam - s.do + 400) / 800; } else if (zi && zi < TAJNE && kam < s.od + 400) { s2 = STREFY[zi - 1]; u = (s.od + 400 - kam) / 800; }
  const mix = (a, b) => mieszaj(a, b, u), cn = k => mieszaj(k, '#0b1430', Math.min(.8, n * .55 + ciemno * .6)), [n1, n2] = niebo(), nb = s.nieb || '', g1 = nb ? mieszaj(n1, nb, .28) : n1, g2 = nb ? mieszaj(n2, nb, .4) : n2;
  c.setTransform(D * Z, 0, 0, D * Z, 0, 0); const wys = H / Z, szer = W / Z;
  let g = c.createLinearGradient(0, 0, 0, sy); const chm = Math.min(1, ciemno * 1.9); g.addColorStop(0, mieszaj(g1, n > .5 ? '#141b2c' : '#3a4454', chm)); g.addColorStop(1, mieszaj(g2, n > .5 ? '#2c3648' : '#73808a', chm)); c.fillStyle = jest(90) ? g : mieszaj(g1, g2, .5); c.fillRect(0, 0, szer, sy + 6);
  const bl = BLASK.poziom, e = { c, cv, szer, wys, sy, kam, w2, t, n, ciemno, zi, L, P, dol, D, Z, g2, fala, slX: -1, slY: 0 };
  if (bl) BLASK.gwiazdy(e); else if (n > .1) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.globalAlpha = n * (1 - ciemno * 2) * (.35 + .5 * Math.abs(Math.sin(t * .7 + i))); if (c.globalAlpha > 0) c.fillRect((i * 137.5) % szer, (i * 61.7) % (sy * .75), i % 4 ? 1.6 : 2.6, i % 4 ? 1.6 : 2.6); } c.globalAlpha = 1; }
  if (n > .5 && ZORZE[zi] && bl) BLASK.zorza(e, ZORZE[zi], n * (1 - ciemno)); else if (n > .5 && (zi === 3 || zi === 8)) for (let k = 0; k < 3; k++) { c.globalAlpha = .16 * n; c.fillStyle = ['#4fe0b3', '#8de0ff', '#c89bf5'][k]; c.beginPath(); for (let x = 0; x <= szer; x += 24) c.lineTo(x, 50 + k * 26 + Math.sin(x * .008 + t * .3 + k) * 26); for (let x = szer; x >= -24; x -= 24) c.lineTo(x, 125 + k * 26 + Math.sin(x * .011 + t * .4 + k) * 20); c.fill(); c.globalAlpha = 1; }
  let slX = -1; const dzien = (godz() - 5.5) / 14.5; if (dzien > 0 && dzien < 1) { const x = szer * (.08 + dzien * .84), y = sy * (.95 - Math.sin(dzien * 3.14) * .78); slX = e.slX = x; e.slY = y; if (bl) BLASK.slonce(e, x, y, false); const q = c.createRadialGradient(x, y, 20, x, y, 240); q.addColorStop(0, '#fff3bdcc'); q.addColorStop(.35, '#ffe9a844'); q.addColorStop(1, '#ffe9a800'); c.globalAlpha = BLASK.slonca(ciemno); c.fillStyle = q; c.fillRect(x - 240, 0, 480, sy + 4); owal(c, x, y, 36, 36, '#ffe28a'); c.globalAlpha = 1; }
  const nc = ((godz() + 4) % 24) / 9.5; if (nc < 1) { const x = szer * (.1 + nc * .8), y = sy * (.9 - Math.sin(nc * 3.14) * .68); slX = e.slX = x; e.slY = y; if (bl) BLASK.slonce(e, x, y, true); const sl = BLASK.slonca(ciemno); if (bl) BLASK.swiec(c, x, y, 100, '#fff6d8', .5 * sl); else { c.globalAlpha = .14; owal(c, x, y, 74, 74, '#fff6d8'); owal(c, x, y, 48, 48, '#fff6d8'); } c.globalAlpha = sl; owal(c, x, y, 27, 27, '#fff6d8'); owal(c, x - 8, y - 5, 6, 6, '#e7dcb5'); owal(c, x + 9, y + 8, 4, 4, '#e7dcb5'); c.globalAlpha = 1; }
  const tec = silaTeczy() * (1 - n) * (1 - ciemno); if (bl) BLASK.tecza(e, tec); else if (pogoda === 'tecza') for (let i = 0; i < 6; i++) { c.globalAlpha = .4 * (1 - n * .6); c.strokeStyle = ['#ff6f7f', '#ffb04f', '#fff06f', '#6fe08f', '#6fb0ff', '#b08fff'][i]; c.lineWidth = 11; c.beginPath(); c.arc(szer * .62, sy + 40, sy * .95 - i * 11, 3.14, 6.29); c.stroke(); } c.globalAlpha = 1;
  if (pogoda === 'meteory' && bl) BLASK.meteory(e); else if (pogoda === 'meteory') { c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * .45 + i * .37) % 1, x = (i * 211 + Math.floor(t * .45 + i * .37) * 97) % szer + u * 190, y = u * sy * .8; c.globalAlpha = Math.sin(u * 3.14); c.strokeStyle = i % 2 ? '#ffe9a8' : '#ffb06f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 42, y - 38); c.stroke(); owal(c, x, y, 4, 4, '#fff'); } c.globalAlpha = 1; }
  niebWyd(szer, sy);
  // chmury i góry w tle
  const ck = mieszaj(mieszaj('#ffffff', g2, .25), '#465061', Math.min(1, ciemno * 1.7 + n * .55));
  if (bl) BLASK.chmury(e, ck, mieszaj(mieszaj(g1, '#4a5563', ciemno), ck, .35)); else if (jest(60)) for (let i = 0; i < 7; i++) { const x = ((i * 311 + t * (5 + i) - kam * .05) % (szer + 340) + szer + 340) % (szer + 340) - 170, y = 34 + (i * 47) % (sy * .42), q = .7 + (i % 3) * .3; c.globalAlpha = .8; owal(c, x, y, 62 * q, 15 * q, ck); owal(c, x - 18 * q, y - 11 * q, 26 * q, 19 * q, ck); owal(c, x + 18 * q, y - 8 * q, 21 * q, 15 * q, ck); } c.globalAlpha = 1;
  if (bl && pogoda === 'upal') BLASK.miraze(e, spokojnie);
  if (pogoda === 'zacmienie' && slX >= 0) { if (bl) BLASK.zacmienie(e, slX, e.slY); else { owal(c, slX, e.slY, 46, 46, '#ffd9a0'); owal(c, slX, e.slY, 40, 40, '#0b0a16'); } }
  if (bl && blysk > .05) BLASK.piorun(e, blysk, ostGrzmot % 9973);
  if (jest(30)) balony(szer, sy, n, cn); const gk = mix(s.gory, s2.gory); if (bl) BLASK.daleki(e, cn(gk));
  if (jest(75)) for (const [pr, wy, bl] of [[.1, 118, .62], [.22, 72, .3]]) { c.fillStyle = mieszaj(cn(gk), mieszaj(g2, n > .5 ? '#2c3648' : '#73808a', chm), bl); c.beginPath(); c.moveTo(0, sy + 4); for (let x = 0; x <= szer + 16; x += 16) { const q = x + kam * pr; c.lineTo(x, sy - Math.max(3, wy * (.45 + .32 * Math.sin(q * .0061 + wy) + .22 * Math.sin(q * .015 + 2)))); } c.lineTo(szer, sy + 4); c.fill();
    if (wy === 72) { const ks = c.fillStyle, a = Math.floor(kam * pr / 19); for (let i = a; i < a + szer / 19 + 2; i++) { const o = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; if (o < .3) continue; const q = i * 19, x = q - kam * pr, y = sy - Math.max(3, wy * (.45 + .32 * Math.sin(q * .0061 + wy) + .22 * Math.sin(q * .015 + 2))) + 3, h = 13 + o * 20; wielokat(c, [[x - h * .3, y], [x, y - h], [x + h * .3, y]], ks); wielokat(c, [[x - h * .22, y - h * .4], [x, y - h * 1.2], [x + h * .22, y - h * .4]], ks); } } }
  if (bl && n > .15 && sylwester()) BLASK.fajerwerki(e, zegar(), Math.min(1, n * 1.4) * (1 - ciemno));
  { const w = nowyRok(); if (bl && w && w.q >= 0) for (let j = 1; j < 4; j++) BLASK.fajerwerki(e, zegar() + j * 37.3, Math.min(1, (180 - w.q) / 30)); }
  if (n < .5 && ciemno < .16) { c.globalAlpha = Math.min(1, (.16 - ciemno) * 20); c.strokeStyle = '#ffffffcc'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = ((i * 233 + t * (16 + i * 3) - kam * .15) % (szer + 100) + szer + 100) % (szer + 100) - 50, y = sy * .28 + (i * 37) % 80 + Math.sin(t + i) * 7, f = Math.sin(t * 5 + i * 2) * 4; c.beginPath(); c.moveTo(x - 10, y - 3 - f); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 10, y - 3 - f); c.stroke(); } c.globalAlpha = 1; }
  // woda
  const wg = cn(mix(s.woda[0], s2.woda[0])), wd = cn(mix(s.woda[1], s2.woda[1])), cg = k => mieszaj(cn(k), wg, .42); // cg: kolor widziany przez wodę
  g = c.createLinearGradient(0, sy, 0, sy + Math.max(330, wys - sy)); g.addColorStop(0, wg); g.addColorStop(1, mieszaj(wd, wg, .42)); c.fillStyle = jest(90) ? g : mieszaj(wd, wg, .6); c.fillRect(0, sy, szer, wys); if (bl) { BLASK.odbicie(e); BLASK.glebia(e, wd); }
  if (slX >= 0 && jest(60)) for (let i = 0; i < 15; i++) { const y = sy + 7 + i * 9, l = (15 + i * 5) * (.6 + .4 * Math.sin(t * 2.2 + i * 1.9)); c.globalAlpha = (1 - i / 15) * .3 * BLASK.slonca(ciemno); owal(c, slX + Math.sin(t * 1.3 + i * 2.1) * 7, y, l, 2.1, n > .5 ? '#fff6d8' : '#ffeeb0'); } c.globalAlpha = 1;
  if (jest(60)) for (let i = 0; i < 22; i++) { const d = i / 22, x = ((i * 173 - kam * (.4 + d * .5) + t * 7) % (szer + 200) + szer + 200) % (szer + 200) - 100; c.globalAlpha = .08 * (1 - d); owal(c, x, sy + 12 + d * 150, 30 + (i * 17) % 50, 1.8, '#fff'); } c.globalAlpha = 1;
  c.save(); c.translate(w2 - kam + (trzes ? Math.sin(t * 71) * trzes * 9 : 0), sy + (trzes ? Math.cos(t * 83) * trzes * 7 : 0));
  // dno
  const pk = mieszaj(mieszaj(cn(mix(s.piach, s2.piach)), wd, .35), wg, .42); c.fillStyle = pk; c.beginPath(); c.moveTo(L, 2000); for (let x = Math.floor(L / 20) * 20; x <= P + 20; x += 20) c.lineTo(x, dno(x)); c.lineTo(P + 20, 2000); c.fill();
  if (jest(30)) for (let i = Math.floor((L - 200) / 620); i <= (P + 200) / 620; i++) ruina(i, cg, n);
  if (jest(60)) for (let i = Math.floor(L / 74); i < P / 74; i++) rosliny(i * 74 + ((i * 7919) % 41), i, cg);
  WYSPY.forEach((w, i) => { if ((w.p1 + 200 > L) && (w.p0 ?? w.x0) - 200 < P) wyspa(w, i, L, P, cn, n, wg, cg, dol); });
  if (bl) { BLASK.kaustyka(e); BLASK.promienie(e, slX < 0 ? 0 : slX - w2); } else if (jest(45) && n < .6 && ciemno < .3) { c.fillStyle = '#fff'; for (let i = Math.floor(L / 170); i < P / 170 + 1; i++) { c.globalAlpha = .05 * (1 - n) * (1 + Math.sin(t * .6 + i * 2)); const x = i * 170; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x - 50, dol); c.lineTo(x - 130, dol); c.fill(); } c.globalAlpha = 1; }
  if (jest(75)) for (const f of cienie) if (!naLadzie(f.x)) { c.globalAlpha = f.o > 4 ? .34 : .82; rysujRybe(c, f.f, f.x, 34 + f.g * (Math.min(dno(f.x), dol) - 80) + Math.sin(t + f.o) * 5, f.d, t + f.o, { cien: f.o > 4 ? mieszaj(wd, '#02070f', .35) : '', lustro: f.v < 0 }); } c.globalAlpha = 1;
  if (lawica) for (let i = 0; i < 14; i++) { const a = t * 1.1 + i * .9; c.globalAlpha = .85; rysujRybe(c, RYBY.find(q => q.z === strefa(lawica.x)), lawica.x + Math.cos(a) * (40 + i * 5), 46 + (i * 13) % 62 + Math.sin(a) * 9, 26, t + i, { cien: '#eafff4', lustro: Math.sin(a) > 0 }); c.globalAlpha = .7; owal(c, lawica.x + Math.sin(i * 5) * 95, 26 - (t * 30 + i * 9) % 26, 2.4, 2.4, '#fff'); } c.globalAlpha = 1;
  const cien9 = wladca && { x: wladca.x + Math.sin(t * .5) * 45, f: WLADCY[wladca.z], l: Math.cos(t * .5) < 0 };
  if (cien9) { c.globalAlpha = .3 + Math.sin(t * 3) * .1; owal(c, cien9.x, 4, 130, 9, '#ff6a4d'); c.globalAlpha = .8; rysujRybe(c, cien9.f, cien9.x, 118, 250, t * .5, { cien: '#04101a', lustro: cien9.l }); c.globalAlpha = 1; owal(c, cien9.x + (cien9.l ? -80 : 80), 104, 5, 5, '#ffcf4f'); }
  if (lowy && lowy.x > L - 700 && lowy.x < P + 700 && !(R.boss && R.f.bestia)) { const X = lowy.x + Math.sin(t * .4) * 70, q = Math.cos(t * .4) < 0; c.globalAlpha = .22 + Math.sin(t * 3) * .08; for (const m of [1, .65, .35]) owal(c, X, 4, 250 * m, 15 * m, '#ff3f2f'); for (let i = 0; i < 12; i++) { const u = (t * .7 + i / 12) % 1; c.globalAlpha = (1 - u) * .7; owal(c, X + Math.sin(i * 5) * 190, 6 - u * 26, 5 * (1 - u) + 2, 5 * (1 - u) + 2, '#e9fbf6'); } c.globalAlpha = .88; rysujRybe(c, lowy.b, X, 150, 430, t * .5, { cien: '#050c14', lustro: q }); c.globalAlpha = 1; owal(c, X + (q ? -140 : 140), 128, 8, 8, '#ff4f3f'); }
  if (R.st === 'hol' && (R.boss || R.f.r > 2)) { const k = R.boss ? '#ff8a4f' : RZADKOSCI[R.f.r].k, q = 26 + Math.sin(t * 6) * 5; c.fillStyle = k; for (const u of [2.4, 1.5, .7]) { c.globalAlpha = .15; c.fillRect(R.x - q * u, -900, q * u * 2, 900); } c.globalAlpha = 1; }
  if (R.st === 'hol' && R.skok) { /* ryba jest w powietrzu: rysuje ją rysujWyskok() */ } else if (R.boss && R.st === 'hol') rysujRybe(c, R.f, R.x + (R.ryba - .5) * 110, 130 - R.ps * 50, R.f.bestia ? 380 : 230, t * 1.6, { lustro: R.cel < R.ryba }); else if (R.st === 'hol') rysujRybe(c, R.f, R.x + (R.ryba - .5) * 90, 74 - R.ps * 48, 72, t * 1.8, { cien: '#06161c', lustro: R.cel < R.ryba });
  rysujTarg(L, P, cn, n); rysujZolwice(L, P, cn, n);
  for (const q of S.wiec) if (q.x > L - 60 && q.x < P + 60) rysujWiec(q.x, wiecRyb(q), cn, n, true); if (!S.ukryj) for (const k of SIEC.inni.values()) for (const x of k.wiec || []) if (x > L - 60 && x < P + 60) rysujWiec(x, 2, cn, n, false);
  if (SIEC.inni.size && !S.ukryj) rysujInnych(L, P);
  // łódź i wydra
  const ly = fala(S.lodzX); if (!gosc && (S.tryb === 'lodz' || (S.lodzX > L - 100 && S.lodzX < P + 100))) { rysujLodz(c, S.lodz, S.lodzX, ly, S.kier, t, false); if (S.tryb === 'lodz') { wydra(); if (!S.ukryj) rysujPasazerow(SIEC.ja, ly - 9); } rysujLodz(c, S.lodz, S.lodzX, ly, S.kier, t, true); if (S.poczta.p) rysujPaczke(c, S.lodzX - S.kier * 44, ly - 12, t, zegar() - S.poczta.p.t <= POCZTA.ekspres); if (S.tryb === 'lodz') { kilwater(S.lodzX, Math.sign(vx) || S.kier, Math.min(1, Math.abs(vx) / 420)); latarenka(S.lodzX, ly, S.kier); }
    c.save(); c.beginPath(); c.rect(L, 15, P - L, 90); c.clip(); c.globalAlpha = .2; c.translate(Math.sin(t * 2) * 2, 26); c.scale(1, -.6); rysujLodz(c, S.lodz, S.lodzX, -ly, S.kier, t, false); if (S.tryb === 'lodz') rysujWydre(c, S.x, -ly - 9, S.kier, t, false, katWedki()); rysujLodz(c, S.lodz, S.lodzX, -ly, S.kier, t, true); c.restore(); }
  if (S.tryb === 'lad') wydra(); if (SIEC.nick && R.st !== 'nurek') { const g = pozGracza(), h = tytulNad(SIEC.ja, g.x, g.y - 98); if (SIEC.dymki.size) dymek(0, g.x, g.y - 104 - h, performance.now()); }
  rysujSkarb(L, P); if (butelka) { c.save(); c.translate(butelka.x, fala(butelka.x)); c.rotate(.5 + Math.sin(t * 2) * .2); prost(c, -6, -14, 12, 22, 5, '#7fd3a0'); prost(c, -3, -23, 6, 10, 2, '#7fd3a0'); prost(c, -3, -27, 6, 6, 2, '#a4683a'); prost(c, -3, -9, 6, 12, 1, '#fff1d2'); c.restore(); }
  if (R.st === 'pokaz' && performance.now() < R.od) {
    const u = ogr(1 - (R.od - performance.now()) / R.dl, 0, 1), p = pozGracza(), x = lerp(R.lx, S.x + S.kier * 26, u), y = lerp(16, p.y - 34, u) - Math.sin(u * 3.14) * 150, k = R.wladca ? '#ffc83d' : RZADKOSCI[R.f.r].k;
    if (bl) BLASK.wyskok(c, t, u, x, y, R.lx, R.wladca ? 6 : R.f.r, k); else if (R.wladca || R.f.r > 1) for (let i = 0; i < 10; i++) { c.save(); c.translate(x, y); c.rotate(i * .628 + t); c.globalAlpha = .22; wielokat(c, [[0, 0], [120, -13], [120, 13]], k); c.restore(); }
    c.globalAlpha = 1; rysujRybe(c, R.f, x, y, R.f.bestia ? 300 : R.wladca ? 190 : R.olb ? 130 : 86, t * 2.5, { mut: R.mut, lustro: S.kier > 0, obrot: (u - .5) * 1.5 }); for (let i = 1; i < 6; i++) { c.globalAlpha = .7 - i * .11; owal(c, x + S.kier * i * 11, y + i * i * 3, 4 - i * .5, 4 - i * .5, '#e9fbf6'); } c.globalAlpha = 1;
  } else splawik();
  rysujWyd();
  // powierzchnia
  c.globalAlpha = .55; c.fillStyle = wg; c.beginPath(); c.moveTo(L, 16); for (let x = Math.floor(L / 12) * 12; x <= P + 12; x += 12) c.lineTo(x, fala(x)); c.lineTo(P + 12, 16); c.fill();
  c.globalAlpha = .85; c.strokeStyle = mieszaj('#f2fffb', wg, n * .5); c.lineWidth = 2.4; c.beginPath(); for (let x = Math.floor(L / 12) * 12; x <= P + 12; x += 12) c.lineTo(x, fala(x)); c.stroke(); c.globalAlpha = 1;
  if (bl) BLASK.tafla(e, slX, n > .5);
  for (const p of czastki) { c.globalAlpha = Math.min(1, p.z * 2.5); owal(c, p.x, p.y, p.r, p.r, p.k); } c.globalAlpha = 1; if (SIEC.inni.size) rysujEfektyInnych(); rysujPokazy(); c.restore();
  for (const [X, co, kol] of [lowy && strefa(S.x) === lowy.z && !(R.boss && R.f.bestia) && [lowy.x, lowy.b.n], wladca && wladca.serw && !R.boss && strefa(S.x) === wladca.z && [wladca.x, 'Władca'], S.poczta.p && !tur && ['spokoj', 'czeka'].includes(R.st) && [pocztaX(S.poczta.p.c), 'Paczka', '#3f8fd0']].filter(Boolean)) { const d = X - kam, k = Math.sign(d); if (Math.abs(d) > w2 - 60) { const x = w2 + k * (w2 - 58) + Math.sin(t * 6) * 6, y = (H <= 560 ? sy + 40 : sy - 150) + (kol ? 112 : 0); owal(c, x, y, 36, 36, kol || '#ff4f3f'); wielokat(c, [[x + k * 21, y], [x - k * 11, y - 18], [x - k * 11, y + 18]], '#fff'); c.textAlign = 'center'; c.font = '800 18px "Baloo 2","Arial Black",sans-serif'; c.fillStyle = '#fff'; c.fillText(co, ogr(x, 80, szer - 80), y + 58); } }
  // bąbelki i wodorosty na pierwszym planie (winietę rysuje CSS)
  for (let i = 0; i < 16; i++) { const u = (t * (.06 + i % 4 * .02) + i * .137) % 1, x = ((i * 191 - kam) % szer + szer) % szer + Math.sin(t + i) * 6; c.globalAlpha = .3 * Math.sin(u * 3.14); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, wys - u * (wys - sy - 20), 2 + i % 4, 0, 7); c.stroke(); }
  c.globalAlpha = .55; c.strokeStyle = mieszaj(wd, '#02070f', .45); c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = ((i * 217 - kam * 1.35) % (szer + 160) + szer + 160) % (szer + 160) - 80, h = 60 + (i * 41) % 70, q = Math.sin(t * .9 + i) * 12; c.lineWidth = 13 - i % 3 * 3; c.beginPath(); c.moveTo(x, wys + 12); c.quadraticCurveTo(x - q, wys - h * .5, x + q, wys - h); c.stroke(); } c.globalAlpha = 1;
  // pogoda i noc
  if (n > 0 || ciemno > .02) { c.globalAlpha = n * .24 + ciemno * .22; c.fillStyle = '#0a1233'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (n > .3) for (const w of WYSPY) for (const [q, x] of w.st) { const X = x + 22 + w2 - kam; if (q === 'oltarz' || q === 'mistrz' || X < -150 || X > szer + 150) continue; const y = sy - 98, G = c.createRadialGradient(X - 29, y, 4, X - 29, y, 95); G.addColorStop(0, '#ffd97799'); G.addColorStop(1, '#ffd97700'); c.globalAlpha = n; c.fillStyle = G; c.fillRect(X - 124, y - 95, 190, 146); c.globalAlpha = 1; }
  if (bl) BLASK.klimat(e); else if (zi === 9 || zi === 11) for (let i = 0; i < (spokojnie ? 10 : 34); i++) { const x = ((i * 137 - kam * .8 + Math.sin(t * .5 + i) * 40) % szer + szer) % szer, y = sy * .35 + (i * 53) % (sy * .62) + Math.sin(t * .8 + i * 2) * 14; c.globalAlpha = (.35 + .5 * Math.abs(Math.sin(t * 1.4 + i))) * (zi === 9 ? .6 : 1); owal(c, x, y, 6, 6, zi === 9 ? '#fff0c033' : '#e8ff7f44'); owal(c, x, y, 2, 2, zi === 9 ? '#fff6d8' : '#f0ffa0'); } c.globalAlpha = 1;
  if (bl) BLASK.teczaWoda(e, tec);
  if (bl && (pogoda === 'deszcz' || pogoda === 'burza')) BLASK.deszcz(e, pogoda === 'burza', spokojnie); else if (pogoda === 'deszcz' || pogoda === 'burza') { c.strokeStyle = '#d9f1ff'; c.globalAlpha = .4; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < (spokojnie ? 30 : 110); i++) { const y = (i * 71 + t * 720) % (sy + 30) - 20, x = ((i * 97 - y * .25 - kam * .5) % szer + szer) % szer; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke(); c.globalAlpha = 1; }
  if (pogoda === 'snieg' && bl) BLASK.sniezyca(e, Math.min(1, .35 + biel), spokojnie); else if (pogoda === 'snieg') { c.globalAlpha = .85; for (let i = 0; i < (spokojnie ? 25 : 90); i++) { const y = (i * 71 + t * (45 + i % 5 * 12)) % (sy + 10), x = ((i * 97 + Math.sin(t + i) * 18 - kam * .5) % szer + szer) % szer; owal(c, x, y, 1.5 + i % 3, 1.5 + i % 3, '#fff'); } c.globalAlpha = 1; }
  if (bl && pogoda === 'wiatr') BLASK.wiatr(e, spokojnie); if (bl && pogoda === 'przyplyw') BLASK.przyplyw(e, wys, spokojnie); else if (pogoda === 'przyplyw') { c.globalAlpha = .22; c.fillStyle = '#2fc0ff'; c.fillRect(0, sy, szer, wys - sy); c.globalAlpha = 1; }
  if (bl && pogoda === 'upal') BLASK.upal(e, spokojnie); else if (pogoda === 'upal') { c.globalAlpha = .14; c.fillStyle = '#ff9a4f'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (bl && pogoda === 'banki') BLASK.banki(e, spokojnie); else if (pogoda === 'banki') { c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.globalAlpha = .5; for (let i = 0; i < 12; i++) { const u = (t * .05 + i * .37) % 1, x = ((i * 173 - kam * .5) % (szer + 80) + szer + 80) % (szer + 80) - 40; c.beginPath(); c.arc(x, sy - u * sy, 8 + i % 4 * 6, 0, 6.29); c.stroke(); } c.globalAlpha = 1; }
  if (pogoda === 'zlota') { c.globalAlpha = .16; c.fillStyle = '#ffb52f'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (mgla > .02 && bl) { if (mgla < .4) BLASK.mgla(e, mgla * Math.min(1, (.4 - mgla) * 8)); if (mgla > .22) BLASK.opar(e, (mgla - .22) * 2.2); } else if (mgla > .02) for (let i = 0; i < 6; i++) { c.globalAlpha = mgla * .5; const x = ((i * 260 + t * 14 - kam * .3) % (szer + 700) + szer + 700) % (szer + 700) - 350; owal(c, x, sy - 60 + (i % 3) * 32, 340, 46, '#e3ecea'); } c.globalAlpha = 1;
  if (blysk > 0) { c.globalAlpha = blysk * (bl ? .2 : .45); c.fillStyle = '#fff'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (bl && wydL.length) BLASK.nastroj(e, wydL.map(q => [q.id, q.f]));
  if (bl) BLASK.koniec(e);
  { const w = nowyRok(); if (w) rysujNowyRok(w, szer, sy, H / Z); }
  if (R.st === 'laduj') { const x = w2 + S.x - kam - 45, y = sy + pozGracza().y - 116; prost(c, x - 4, y - 4, 98, 20, 10, '#10333a'); prost(c, x, y, 90, 12, 6, '#fff1d2'); prost(c, x + 82, y, 8, 12, 3, '#ffc83d'); prost(c, x, y, Math.max(8, 90 * R.sila), 12, 6, R.sila > .92 ? '#ffc83d' : '#ff6a4d'); }
  c.setTransform(D, 0, 0, D, 0, 0); if (R.st === 'hol') wskaznik();
}
// Gest wybrany przez gracza albo sam z siebie: po 25 s bez ruchu wydra się przeciąga, po minucie zasypia
// Zwierzaki na wyspach: miejsce i trasa ze wspólnego zegara, a przed wydrą każdy ucieka u siebie na ekranie
const ZYCIE = { trawa: 'motyl', grzyb: 'jez', wierzba: 'jez', swietlik: 'motyl', piasek: 'krab', skala: 'krab', lod: 'pingwin', laka12: 'motyl', wrak: 'krab',
  poczta: 'golab', strych: 'mysz', ksiazki: 'mysz', kalamarze: 'mysz', cukier: 'mysz', porcelana: 'kot', czajnik: 'kot', peron: 'kot', neon: 'kot', katedra: 'kot', krawedz: 'kot',
  krysztal: 'slimak', lustro: 'slimak', ksiezyc: 'slimak', szklarnia: 'slimak', gwiazda: 'slimak', sloiki: 'slimak', zegar: 'ptaszek', zabawki: 'ptaszek', balon: 'ptaszek', burza: 'ptaszek', lawa: 'salamandra', bursztyn: 'salamandra' }, plochy = new Map();
// Jeden zwierzak: tak samo na wyspie i w albumie
function rysujZw(c, co, { x, kier, T, i, f, n, ucieka, cn, typ }) {
    if (co === 'krab') {
      const o = Math.sin(T * (ucieka ? 22 : 7) + i), y = -57 - Math.abs(o) * (ucieka ? 2.5 : 1), k = cn(typ === 'skala' ? '#8a6f9f' : '#e8683f'); c.globalAlpha = 1; c.strokeStyle = k; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const q of [-1, 1]) for (let j = 0; j < 3; j++) { c.moveTo(x + q * 6, y + 1); c.lineTo(x + q * (10 + j * 2.4), y + 6 + Math.sin(T * 14 + j * 2) * 1.2); } c.stroke();
      owal(c, x, y, 9.5, 6.4, k); for (const q of [-1, 1]) { owal(c, x + q * 12, y - 6 - (ucieka ? 5 : 0) - o * 1.5, 3.8, 3.4, k); prost(c, x + q * 3.4 - .7, y - 10, 1.4, 6, 0, k); owal(c, x + q * 3.4, y - 10.5, 1.9, 1.9, '#1a1412'); }
    } else if (co !== 'pingwin') {
      const bieg = T * (ucieka ? 24 : 8) + i, k3 = Math.floor(f * 3); c.globalAlpha = 1; c.save(); c.translate(x, -51); c.scale(kier, 1); c.lineCap = 'round';
      if (co === 'mysz') { const k = cn(['#a89888', '#8f8a98', '#c8a888'][k3]); c.translate(0, -Math.abs(Math.sin(bieg)) * (ucieka ? 4 : 1)); c.strokeStyle = cn('#e0a0a0'); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-9, -4); c.quadraticCurveTo(-19, -3, -23, -11 + Math.sin(T * 4 + i) * 3); c.stroke(); owal(c, 0, -6, 11, 7, k); owal(c, 9, -9, 6.2, 5.2, k); owal(c, 5.5, -15, 4.4, 4.4, k); owal(c, 5.5, -15, 2.5, 2.5, cn('#f0b8b8')); owal(c, 15, -8.5, 1.6, 1.4, cn('#e88f8f')); owal(c, 10.5, -10.5, 1.2, 1.2, '#1a1412'); }
      else if (co === 'kot') { const k = cn(['#4a4450', '#e0954f', '#e8e0d8'][k3]), s = Math.sin(bieg * .8) * 3; c.strokeStyle = k; c.lineWidth = 4; c.beginPath(); c.moveTo(-13, -13); c.quadraticCurveTo(-24, -16, -20 + Math.sin(T * 2 + i) * 5, -32); c.stroke(); for (const [X, q] of [[-10, s], [-5, -s], [7, s], [11, -s]]) prost(c, X + q - 2, -9, 4, 10, 2, k); owal(c, 0, -13, 15, 7.5, k); owal(c, 14, -21, 8.4, 7.4, k); wielokat(c, [[7, -24], [9, -33], [14, -27]], k); wielokat(c, [[15, -27], [20, -33], [21.5, -23]], k); if (Math.sin(T * .7 + f * 9) > -.92) for (const X of [13, 19]) owal(c, X, -22, 1.6, 1.9, k3 ? '#2a2018' : '#c8f07f'); owal(c, 17, -18.6, 1.2, .9, cn('#f0a0a0')); prost(c, 7, -15.5, 9, 2.6, 1, cn('#d8574a')); }
      else if (co === 'slimak') { const k = ['#9fe8ff', '#f0a8ff', '#ffe08f'][k3], r = Math.sin(T * 2 + i) * 1.6; if (n > .3 && BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, -2, -12, 34, k, n * .7)); owal(c, 2, -2, 15 + r, 3.6, cn('#d8c8b0')); prost(c, 11, -13, 5, 12, 2.5, cn('#d8c8b0')); for (const X of [12, 16]) { prost(c, X, -21 + (ucieka ? 6 : 0), 1.3, 9, 0, cn('#d8c8b0')); owal(c, X + .6, -21 + (ucieka ? 6 : 0), 1.7, 1.7, '#1a1412'); } owal(c, -2, -11, 10, 9.4, k); owal(c, -1, -10, 6.4, 6, '#ffffff', 0); owal(c, -.4, -9.6, 3.6, 3.4, k); }
      else if (co === 'ptaszek') { const k = cn(['#e05a5a', '#4f9fd8', '#e8b83f'][k3]), h = Math.abs(Math.sin(bieg * .7)) * (ucieka ? 18 : 6); c.translate(0, -h); c.save(); c.translate(-10, -13); c.rotate(T * 5); prost(c, -1.4, -6, 2.8, 12, 1, cn('#c8a050')); c.restore(); for (const X of [-3, 3]) prost(c, X, -4, 1.6, 5, 0, cn('#c8a050')); owal(c, 0, -11, 10, 8, k); owal(c, 1, -8.5, 6.4, 4.8, cn('#fff0d0')); owal(c, 7, -19, 5.8, 5.6, k); wielokat(c, [[12, -20.5], [18, -18.5], [12, -16.5]], cn('#f0a03f')); owal(c, 8.6, -20, 1.3, 1.3, '#1a1412'); owal(c, -3, -12 - h * .3, 5.6, 3.4, cn('#ffffff'), .5); }
      else if (co === 'jez') { // przestraszony zwija się w kulkę i się turla
        const k = cn(['#7a5a40', '#6a5248', '#94714a'][k3]), j = cn('#e8c8a0'), kolce = (r, a, b) => { for (let q = a; q < b; q += .3) wielokat(c, [[Math.cos(q - .16) * r, Math.sin(q - .16) * r], [Math.cos(q) * (r + 5), Math.sin(q) * (r + 5)], [Math.cos(q + .16) * r, Math.sin(q + .16) * r]], k); };
        if (ucieka) { c.translate(0, -10); c.rotate(T * 9); owal(c, 0, 0, 10, 10, k); kolce(9.4, 0, 6.2); owal(c, 3, 2, 4, 3, j); }
        else { for (const X of [-6, 7]) owal(c, X + Math.sin(bieg) * 2, 0, 3, 2, j); c.save(); c.translate(-1, -8); owal(c, 0, 0, 12, 9, k); kolce(9.6, 2.9, 5.9); c.restore(); owal(c, 10, -6, 6.4, 5, j); owal(c, 16.6, -6, 1.8, 1.7, '#1a1412'); owal(c, 11.5, -8, 1.3, 1.3, '#1a1412'); if (i % 2) { owal(c, -4, -21, 4.4, 4.2, cn('#d8483f')); prost(c, -4.4, -27, 1.4, 4, 0, cn('#5a3a26')); } }
      }
      else if (co === 'golab') { // listonosz z torbą, kiwa głową przy każdym kroku
        const k = cn(['#8f9fb4', '#d8dde4', '#a88f86'][k3]), g = Math.sin(bieg) * 2.4; if (ucieka) c.translate(0, -12 - Math.abs(Math.sin(T * 9)) * 8); for (const X of [-2, 4]) prost(c, X + Math.sin(bieg + X) * 2, -5, 1.8, 6, 0, cn('#e07a5a')); wielokat(c, [[-8, -13], [-23, -9], [-21, -15], [-8, -18]], k); owal(c, 0, -13, 12, 8, k); owal(c, 9 + g * .4, -20, 5, 7, cn('#5fa08f')); owal(c, 11 + g, -26, 5.8, 5.4, k); wielokat(c, [[16 + g, -27.5], [22 + g, -25], [16 + g, -23.5]], cn('#f0b86a')); owal(c, 12.6 + g, -27, 1.3, 1.3, '#1a1412');
        c.save(); c.translate(-3, -15); c.rotate(ucieka ? Math.sin(T * 26) * .8 : 0); owal(c, 0, 0, 8.4, 4.6, cn(k3 === 1 ? '#b4bcc8' : '#6f7c90')); c.restore(); c.strokeStyle = cn('#7a4a2a'); c.lineWidth = 1.6; c.beginPath(); c.moveTo(8, -18); c.lineTo(1, -8); c.stroke(); prost(c, -5, -10, 12, 8, 2, cn('#b8763f')); prost(c, -3, -13, 8, 5, 1, cn('#fff6e0')); prost(c, -5, -10, 12, 3, 1, cn('#935a2c'));
      }
      else { const k = cn(['#e8582f', '#d88a2f', '#5a4a58'][k3]); c.strokeStyle = k; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -5); c.quadraticCurveTo(-17, -4 + Math.sin(bieg) * 4, -25, -5 - Math.sin(bieg) * 4); c.stroke(); c.lineWidth = 2.6; c.beginPath(); for (const X of [-6, 7]) { c.moveTo(X, -4); c.lineTo(X + Math.sin(bieg) * 4, 1); } c.stroke(); owal(c, 0, -5.5, 12, 4.8, k); owal(c, 13, -7, 6.2, 4.6, k); for (let j = 0; j < 4; j++) owal(c, -8 + j * 6, -7.5, 1.7, 1.5, '#ffd86f'); owal(c, 15, -9, 1.3, 1.3, '#1a1412'); if (n > .3 && BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, 0, -6, 30, '#ff8f3f', n * .6)); }
      c.restore();
    } else {
      const o = Math.sin(T * (ucieka ? 16 : 5) + i) * .1; c.globalAlpha = 1; c.save(); c.translate(x, -51); c.scale(kier, 1); c.rotate(o); owal(c, -3, 0, 4.4, 2.2, cn('#f0a03f')); owal(c, 4, 0, 4.4, 2.2, cn('#f0a03f')); owal(c, 0, -14, 9.5, 14, cn('#33415a')); owal(c, 2.4, -12, 6.6, 10.5, cn('#f7fbff')); owal(c, -7, -14, 2.8, 8.5, cn('#26324a'), ucieka ? .9 : .15); owal(c, 1, -29, 7.4, 6.8, cn('#33415a')); wielokat(c, [[7, -30], [13.5, -27.5], [7, -26]], cn('#f0a03f')); owal(c, 4, -30, 1.5, 1.5, '#ffffff'); owal(c, 4.4, -30, .8, .8, '#1a1412'); prost(c, -5, -24.5, 11, 3.2, 1.5, cn(['#d8574a', '#4a9fd8', '#e0b83f'][i])); c.restore();
    }
}
function zycieWyspy(w, L, P, n, cn) { if (!jest(60)) return;
  const co = ZYCIE[w.typ]; if (!co) return; const nr = WYSPY.indexOf(w), T = zegar() % 36000, a = w.x0 + 110, b = w.x1 - 110, ile = co === 'motyl' ? 6 : 3; c.save();
  for (let i = 0; i < ile; i++) {
    const f = ziarno(nr, i, 771), v = ziarno(nr, i, 772), kl = nr * 10 + i, baza = a + ((i + f) / ile) * (b - a), X0 = baza + Math.sin(T * (.12 + v * .1) + f * 6) * 70; if (X0 < L - 140 || X0 > P + 140) continue;
    let u = plochy.get(kl) || 0; const blisko = S.tryb === 'lad' && WYSPY[S.wyspa] === w && Math.abs(X0 + u - S.x) < 62 && Math.abs(vx) > 90; u += ((blisko ? Math.sign(X0 - S.x || 1) * 90 : 0) - u) * .06; plochy.set(kl, u); const x = ogr(X0 + u, w.x0 + 40, w.x1 - 40), ucieka = Math.abs(u) > 12, st = Math.cos(T * (.12 + v * .1) + f * 6) >= 0 ? 1 : -1, kier = ucieka ? Math.sign(u) : st, rad = serca.some(q => q.kl === kl && t - q.t0 < 1); zwierz.set(kl, { x, co, w: nr }); c.save(); if (rad) c.translate(0, -Math.abs(Math.sin(t * 9)) * 9);
    if (co === 'motyl') {
      if (n < .5) { const y = -92 - v * 34 + Math.sin(T * 1.7 + f * 9) * 13 - Math.abs(u) * .3, m = Math.abs(Math.sin(T * 11 + i)), k = ['#ffb04f', '#8fd0ff', '#ff9fc8', '#fff0a0'][Math.floor(f * 4)]; c.globalAlpha = 1 - n; for (const q of [-1, 1]) { owal(c, x + q * 4.4 * m, y - 2, 4.8 * m + .5, 5.6, k, q * .4); owal(c, x + q * 3.4 * m, y + 4, 3.4 * m + .5, 3.8, k, -q * .4); } prost(c, x - .9, y - 5, 1.8, 11, 1, '#3a2a20'); }
      else { const y = -80 - v * 46 + Math.sin(T * .9 + f * 9) * 16, m = Math.max(0, Math.sin(T * 1.6 + f * 20)) * (n - .4) * 1.6; if (BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, x, y, 17, '#d8ff7f', m)); c.globalAlpha = Math.min(1, m); owal(c, x, y, 2, 2, '#f4ffb8'); }
    } else rysujZw(c, co, { x, kier, T, i, f, n, ucieka, cn, typ: w.typ });
    c.restore();
  }
  rysujSerca(c); c.restore();
}
// Ognisko na Przystani pali się nocą, u każdego tak samo; w deszczu tylko się żarzy
const OGNISKO = -330, ogien = () => Math.max(0, Math.min(1, (noc() - .3) * 2.5)) * (pogoda === 'deszcz' || pogoda === 'burza' ? .4 : 1);
function rysujOgnisko(x, y, m, cn) {
  c.save(); for (const [X, w] of [[-104, 58], [46, 58]]) { prost(c, x + X, y - 15, w, 13, 6, cn('#7a5236')); owal(c, x + X + w - 2, y - 8.5, 4, 6.5, cn('#c89a6a')); }
  if (m > .02 && BLASK.poziom) BLASK.dodaj(c, () => { const d = 1 + Math.sin(t * 9) * .04 + Math.sin(t * 23) * .03; BLASK.swiec(c, x, y - 26, 230 * d, '#ff9a3f', m * .6); BLASK.swiec(c, x, y - 20, 90 * d, '#ffd98f', m * .8); c.globalAlpha = 1; });
  for (let i = 0; i < 7; i++) owal(c, x - 27 + i * 9, y - 3 + (i % 2) * 2, 7, 5, cn(i % 2 ? '#8a8f98' : '#6f757f')); for (const a of [-.42, .42]) { c.save(); c.translate(x, y - 8); c.rotate(a); prost(c, -24, -4, 48, 8, 4, cn('#5a3a26')); c.restore(); }
  if (m > .02) for (const [s, k] of [[1, '#ff6a2f'], [.7, '#ffa83f'], [.4, '#fff0a8']]) for (let i = -1; i < 2; i++) { const h = (46 - Math.abs(i) * 16) * s * m * (1 + Math.sin(t * (8 + i * 2) + i * 2) * .14), X = x + i * 11 * s, w = 11 * s, q = Math.sin(t * 6 + i) * 5 * s; c.globalAlpha = .92; c.fillStyle = k; c.beginPath(); c.moveTo(X - w, y - 9); c.quadraticCurveTo(X - w, y - 9 - h * .55, X + q, y - 9 - h); c.quadraticCurveTo(X + w, y - 9 - h * .55, X + w, y - 9); c.fill(); }
  if (m > .02) for (let i = 0; i < 12; i++) { const u = (t * .32 + i * .618) % 1; c.globalAlpha = (1 - u) * m; owal(c, x + Math.sin(i * 5 + t * 1.4) * (6 + u * 26), y - 38 - u * 120, 1.9, 1.9, i % 2 ? '#ffd27f' : '#ff9a4f'); }
  c.restore();
}
const GESTY_G = ['macha', 'taniec', 'radosc', 'siad', 'salto', 'banki', 'lezak', 'lampion', 'zimne']; let gestW = null, bezRuchu = 0;
const gest = () => gestW ? gestW.id : bezRuchu > 60 ? 'spi' : bezRuchu > 25 && bezRuchu < 28 ? 'ziewa' : '';
function zrobGest(id) { if (R.st !== 'spokoj') return; gestW = gestW && gestW.id === id ? null : { id, do: t + GESTY[id].T }; bezRuchu = 0; }
function ruchGestow(dt) { const rusza = klaw.l || klaw.p || (R.st !== 'spokoj' && R.st !== 'pokaz'); bezRuchu = rusza || panel ? 0 : bezRuchu + dt; if (gestW && (t > gestW.do || rusza || (gestW.id === 'pianka' && ogien() < .1))) gestW = null; }
function wydra() { WYGLAD.gest = gest(); rysujSiebie(); WYGLAD.gest = ''; }
// Kompan reaguje na to, co się dzieje: cieszy się, boi bestii, wypatruje ryby w holu i śpi razem z wydrą
const nastrojKompana = (st, g, boss) => st === 'hol' ? boss ? 'strach' : 'czuwa' : st === 'pokaz' || g === 'radosc' || g === 'taniec' ? 'radosc' : g === 'spi' ? 'spi' : '';
function kompanZyje(id, x, y, kier, idzie, m) {
  if (idzie || !m) { rysujKompana(c, id, x, y, kier, t, idzie); return; } const h = Math.abs(Math.sin(t * 8 + 1)); c.save(); c.translate(x, y);
  if (m === 'radosc') { c.translate(0, -h * 17); c.rotate(Math.sin(t * 8) * .16); c.scale(1 - h * .05, 1 + h * .08); } else if (m === 'strach') { c.translate(Math.sin(t * 47) * 1.4, 0); c.scale(1.08, .84); } else if (m === 'spi') c.scale(1.12, .8 + Math.sin(t * 1.5 + 1) * .025); else c.rotate(kier * (.09 + Math.sin(t * 5) * .035));
  rysujKompana(c, id, 0, 0, kier, m === 'spi' ? 3.7 : t, false); c.restore(); c.save(); c.translate(x, y);
  if (m === 'radosc') for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1, X = Math.sin(i * 2.6 + t) * 15, Y = -34 - u * 28, r = 4.5 * Math.sin(u * 3.14); owal(c, X - r * .45, Y, r * .62, r * .62, '#ff7f9f'); owal(c, X + r * .45, Y, r * .62, r * .62, '#ff7f9f'); wielokat(c, [[X - r * 1.02, Y + r * .22], [X + r * 1.02, Y + r * .22], [X, Y + r * 1.35]], '#ff7f9f'); }
  else if (m === 'strach') { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; c.globalAlpha = 1 - u; owal(c, (i ? 1 : -1) * (13 + u * 9), -27 + u * 9, 2, 3.2, '#9fe4ff'); } }
  else if (m === 'spi') { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineJoin = 'round'; for (let i = 0; i < 2; i++) { const u = (t * .3 + i / 2) % 1, r = 3 + u * 4, X = 9 + u * 11, Y = -28 - u * 20; c.globalAlpha = Math.sin(u * 3.14); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + r, Y); c.lineTo(X, Y + r); c.lineTo(X + r, Y + r); c.stroke(); } }
  c.restore();
}
function rysujSiebie() { const p = pozGracza(); if (S.kompan && !gosc) { const l = S.tryb === 'lodz', x = l ? S.x - S.kier * 30 : ogr(komX, ...zakres(S.wyspa)); kompanZyje(S.kompan, x, l ? p.y : grunt(x), S.kier, !l && Math.abs(vx) > 5, nastrojKompana(R.st, gest(), R.boss)); } rysujWydre(c, p.x, p.y, S.kier, t, S.tryb === 'lad' && Math.abs(vx) > 5, katWedki()); }
// Inni gracze: łódź, kompan, wydra w swoim stroju, żyłka, nick i dymek czatu
function rysujInnych(L, P) {
  const teraz = performance.now(), l = [...SIEC.inni.values()].filter(q => q.px > L - 160 && q.px < P + 160).sort((a, b) => Math.abs(b.px - S.x) - Math.abs(a.px - S.x)).slice(-30);
  for (const q of l) {
    if (q.pas && (q.pas === SIEC.ja || SIEC.inni.has(q.pas))) continue; // siedzi w łodzi kapitana
    const lodz = q.tryb === 'lodz', wys = WYSPY[q.wyspa] || WYSPY[0], x = q.px, y = lodz ? fala(x) - 9 : grunt(x, wys), idzie = q.idzie, nurek = q.st === 'nurek';
    c.globalAlpha = 1; if (lodz) rysujLodz(c, q.lodz, x, y + 9, q.kier, t, false);
    if (q.kompan) kompanZyje(q.kompan, x - q.kier * (lodz ? 30 : 46), y, q.kier, !lodz && idzie, idzie ? '' : nastrojKompana(q.st, q.gest, false));
    if (!nurek) osoba(q, x, y, !lodz && idzie); if (lodz) rysujPasazerow(q.id, y);
    if (lodz) { rysujLodz(c, q.lodz, x, y + 9, q.kier, t, true); if (q.pacz) rysujPaczke(c, x - q.kier * 44, y - 3, t, q.pacz === 2); if (idzie) kilwater(x, q.kier, .7); latarenka(x, y + 9, q.kier); }
    podpis(q, x, y, teraz);
  }
  c.globalAlpha = 1;
}
// Ślad za płynącą łodzią: piana na tafli, smugi pod wodą i fala przy dziobie; m to siła od 0 do 1
function kilwater(x, kier, m) {
  if (!BLASK.poziom || m < .05) return; const n = noc(), k = n > .5 ? '#a8c8f0' : '#f4fffc'; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const u = i / 26, X = x - kier * (58 + u * 210 * m), a = (1 - u) ** 1.5 * m * (n > .5 ? .5 : .85), w = 9 - u * 5 + Math.sin(i * 2.7 + t * 7) * 2; c.globalAlpha = Math.max(0, a); owal(c, X, fala(X) + 1 + Math.sin(i * 1.9 + t * 5) * 1.5, Math.max(1, w), Math.max(.8, w * .34), k); }
  for (let i = 0; i < 3; i++) { c.globalAlpha = (.3 - i * .08) * m; c.strokeStyle = k; c.lineWidth = 2.4 - i * .5; c.beginPath(); for (let j = 0; j <= 12; j++) { const X = x - kier * (40 + j * (16 + i * 4) * m); c.lineTo(X, fala(X) + 8 + i * 7 + j * (.7 + i * .5) + Math.sin(j * .9 - t * 6 + i) * 1.8); } c.stroke(); }
  const d = x + kier * 66; for (let i = 0; i < 7; i++) { const u = (t * 2.4 + i / 7) % 1; c.globalAlpha = (1 - u) * m * .8; owal(c, d - kier * u * 30, fala(d) - Math.sin(u * 3.14) * 13 * m + 2, 3.4 - u * 2, 3 - u * 1.8, k); }
  c.restore();
}
// Latarenka na dziobie: nocą oświetla łódź i kładzie blask na wodę
function latarenka(x, y, kier) {
  const n = noc(); if (!BLASK.poziom || n < .15) return; const X = x + kier * 52, m = n * (.88 + Math.sin(t * 9 + x) * .04 + Math.sin(t * 3.7) * .05); c.strokeStyle = '#2c2530'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, y - 14); c.lineTo(X, y - 36); c.lineTo(X + kier * 7, y - 38); c.stroke();
  prost(c, X + kier * 7 - 4, y - 36, 8, 10, 2, '#ffd977'); BLASK.dodaj(c, () => { BLASK.swiec(c, X + kier * 7, y - 31, 92, '#ffb84f', m * .6); BLASK.swiec(c, X + kier * 7, y - 31, 15, '#fff0c0', m); BLASK.swiec(c, X + kier * 7, y + 26, 62, '#ffb84f', m * .32, 20); });
}
function rysujPasazerow(id, y) { for (const q of SIEC.inni.values()) if (q.pas === id) { osoba(q, q.px, y, false); podpis(q, q.px, y - 24, performance.now()); } if (gosc === id) wydra(); }
function osoba(q, x, y, idzie) { const lowi = q.hx !== null && !q.idzie && ['czeka', 'branie', 'hol'].includes(q.st), stroj = WYGLAD.id; c.globalAlpha = 1;
  { const w = { kat: lowi ? -.5 : -.95, ugiecie: q.st === 'hol' ? 24 + Math.sin(t * 22) * 4 : 6, i: q.wedka }; WYGLAD.id = q.stroj; WYGLAD.gest = lowi ? '' : q.gest; rysujWydre(c, x, y, q.kier, t, idzie, w); WYGLAD.id = stroj; WYGLAD.gest = '';
      if (lowi) { const C = Math.cos(w.kat), s = Math.sin(w.kat), a = x + q.kier * (9 + C * 66 - s * w.ugiecie), b = y - 24 + s * 66 + C * w.ugiecie, h = fala(q.hx); c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + q.hx) / 2, (b + h) / 2 + 12, q.hx, h - 8); c.stroke(); owal(c, q.hx, h, 5.5, 5.5, '#ff4f32'); } }
}
function podpis(q, x, y, teraz) { const nurek = q.st === 'nurek'; c.globalAlpha = 1;
    c.textAlign = 'center'; c.font = '800 14px Nunito,"Trebuchet MS",sans-serif'; const n = q.nick + (nurek ? ' nurkuje' : ''), sz = c.measureText(n).width + 14; prost(c, x - sz / 2, y - 116, sz, 20, 7, '#0a2f36cc'); c.fillStyle = '#fff'; c.fillText(n, x, y - 101);
    dymek(q.id, x, y - 126 - tytulNad(q.id, x, y - 119), teraz);
}
// Kolorowa plakietka z tytułem; zwraca, ile zajęła miejsca
function tytulNad(id, x, y) { const q = TYTULY[SIEC.tytuly[id]]; if (!q) return 0; c.save(); c.globalAlpha = 1; c.textAlign = 'center'; c.font = '800 12px Nunito,"Trebuchet MS",sans-serif'; const s = c.measureText(q[0]).width + 14; prost(c, x - s / 2, y - 17, s, 17, 6, q[1]); c.fillStyle = '#1a1420'; c.fillText(q[0], x, y - 4); c.restore(); return 20; }
function dymek(id, x, y, teraz) { bezTlumaczenia(() => rysujDymek(id, x, y, teraz)); }
function rysujDymek(id, x, y, teraz) {
  const d = SIEC.dymki.get(id); if (!d) return; if (teraz > d.do) { SIEC.dymki.delete(id); return; }
  c.font = '800 14px Nunito,"Trebuchet MS",sans-serif'; c.textAlign = 'center'; const w = ['']; for (const s of d.s.split(' ')) { const u = w[w.length - 1] + (w[w.length - 1] ? ' ' : '') + s; if (c.measureText(u).width > 210 && w[w.length - 1]) w.push(s); else w[w.length - 1] = u; }
  const sz = Math.min(330, Math.max(...w.map(q => c.measureText(q).width))) + 20, h = w.length * 18 + 10; prost(c, x - sz / 2, y - h, sz, h, 9, '#fff1d2'); wielokat(c, [[x - 6, y - 1], [x + 6, y - 1], [x, y + 7]], '#fff1d2'); c.fillStyle = '#10333a'; w.forEach((q, i) => c.fillText(q, x, y - h + 19 + i * 18, 330));
}
function splawik() {
  const p = czubek(), fx = WEDKI[S.wedka].fx; let x, y, gl = 0;
  if (fx) for (let i = 0; i < (spokojnie ? 2 : 6); i++) { const u = (t * .7 + i / 6) % 1, a = i * 2.4 + t; c.globalAlpha = 1 - u; const q = fx === 'ogien' ? [p.x + Math.sin(a * 3) * 5, p.y - u * 34] : fx === 'lod' ? [p.x + Math.sin(a) * 14, p.y + u * 36] : [p.x + Math.cos(a) * 24 * u, p.y + Math.sin(a) * 24 * u]; owal(c, q[0], q[1], 3.4 * (1 - u) + .8, 3.4 * (1 - u) + .8, barwa(fx === 'tecza' ? 'tecza' : WEDKI[S.wedka].k, i * 60)); } c.globalAlpha = 1;
  if (R.st === 'lot') { x = lerp(R.od.x, R.cel, R.f); y = lerp(R.od.y, 0, R.f) - Math.sin(R.f * 3.14) * 95; }
  else if (['czeka', 'branie', 'hol'].includes(R.st)) { gl = R.st === 'branie' ? 15 + Math.sin(t * 30) * 3 : R.st === 'hol' ? 10 : R.skub > 0 ? 7 : 0; x = R.x + (R.st === 'hol' ? (R.ryba - .5) * 90 : 0); y = fala(x) + gl; if (R.skok) ({ x, y } = wLocie(R.skok)); }
  else { x = p.x + Math.sin(t * 2) * 2; y = p.y + 24; }
  c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + x) / 2, Math.max(p.y, y - 20) * (R.st === 'czeka' ? .55 : .8) + p.y * .2, x, y - 11); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 2, 6.5, 0, 3.15); c.fill(); c.fillStyle = '#ff4f32'; c.beginPath(); c.arc(x, y - 2, 6.5, 3.1, 6.3); c.fill(); c.fillRect(x - 1.2, y - 14, 2.4, 7);
  if (R.st === 'branie') { const q = 1 + Math.sin(t * 18) * .08; c.save(); c.translate(x, y - 74); c.scale(q, q); owal(c, 0, 0, 25, 25, '#ffc83d'); prost(c, -4, -16, 8, 20, 4, '#2a0d05'); owal(c, 0, 11, 4.5, 4.5, '#2a0d05'); c.restore(); }
}
// Wraki i ruiny na dnie: sama ozdoba, a miejsce i rodzaj wynikają z numeru odcinka, więc u każdego leżą tak samo
function ruina(i, cn, n) {
  if (ziarno(i, 641) > .62) return; const x = i * 620 + ziarno(i, 642) * 380, y = dno(x) + 8; if (y > H / Z * .5 + 20 || WYSPY.some(w => x > (w.p0 ?? w.x0) - 130 && x < w.p1 + 130)) return;
  const typ = Math.floor(ziarno(i, 643) * 5), k = ziarno(i, 644) < .5 ? -1 : 1, d1 = cn('#6a4a34'), d2 = cn('#8a6446'), s1 = cn('#7f8c8e'), s2 = cn('#a4b0ae'), mech = cn('#4f8a62'), swiatlo = (X, Y, r, kol) => { const m = .3 + .12 * Math.sin(t * 1.7 + i) + n * .3; if (BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, X, Y, r, kol, m)); else { c.globalAlpha = m * .4; owal(c, X, Y, r * .6, r * .6, kol); c.globalAlpha = 1; } };
  c.save(); c.translate(x, y); c.scale(k, 1); c.lineCap = 'round';
  if (typ === 0) { // przełamana łódka z latarnią, która wciąż świeci
    c.save(); c.rotate(-.16); wielokat(c, [[-86, -34], [-8, -30], [-16, -14], [-4, -2], [-14, 8], [-66, 8]], d1); prost(c, -90, -40, 84, 8, 3, d2); for (let j = 0; j < 3; j++) { c.strokeStyle = d2; c.lineWidth = 2; c.beginPath(); c.moveTo(-78 + j * 4, -24 + j * 10); c.lineTo(-18, -20 + j * 10); c.stroke(); } prost(c, -54, -104, 6, 68, 2, d2); wielokat(c, [[-48, -100], [-14, -78], [-26, -62], [-48, -52]], cn('#c8c0a8')); c.restore();
    c.save(); c.translate(48, 0); c.rotate(.34); wielokat(c, [[-30, -20], [44, -28], [28, 10], [-24, 10], [-34, -4]], d1); prost(c, -32, -28, 78, 8, 3, d2); c.restore(); owal(c, -62, -34, 13, 4, mech); prost(c, 2, -20, 12, 18, 3, cn('#4a4038')); owal(c, 8, -11, 4, 6, '#ffe08f'); swiatlo(8, -11, 62, '#ffd27a');
  } else if (typ === 1) { // brama z kolumn, jedna już leży
    for (const [X, h] of [[-46, 96], [30, 82]]) { prost(c, X - 11, -h, 22, h, 2, s1); for (let j = -1; j < 2; j++) prost(c, X + j * 6 - 1.2, -h + 8, 2.4, h - 14, 1, s2); prost(c, X - 16, -h - 8, 32, 9, 2, s2); prost(c, X - 16, -8, 32, 9, 2, s2); }
    c.save(); c.translate(-46, -104); c.rotate(.18); prost(c, -20, -14, 74, 14, 2, s1); prost(c, -20, -16, 74, 4, 2, s2); c.restore(); c.save(); c.translate(78, -9); c.rotate(-.08); prost(c, -26, -9, 60, 18, 3, s1); owal(c, 34, 0, 5, 9, s2); c.restore(); for (const [X, Y] of [[-46, -104], [30, -90], [74, -18]]) owal(c, X, Y, 15, 4.5, mech);
  } else if (typ === 2) { // wielka kotwica z łańcuchem
    c.rotate(.3); c.strokeStyle = cn('#5c6a70'); c.lineWidth = 11; c.beginPath(); c.moveTo(0, -92); c.lineTo(0, -4); c.moveTo(-25, -72); c.lineTo(25, -72); c.stroke(); c.beginPath(); c.arc(0, -38, 38, .25, 2.9); c.stroke(); for (const q of [-1, 1]) wielokat(c, [[q * 48, -42], [q * 24, -30], [q * 41, -14]], cn('#5c6a70')); c.lineWidth = 6; c.beginPath(); c.arc(0, -102, 10, 0, 6.29); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = cn('#7f8c90'); for (let j = 0; j < 6; j++) { c.beginPath(); c.ellipse(14 + j * 13, -106 + j * j * 3.2, 7.5, 4.5, .3 + j * .2, 0, 6.29); c.stroke(); } owal(c, -18, -72, 12, 4, mech);
  } else if (typ === 3) { // dzwon, który kołysze prąd
    prost(c, -42, -92, 8, 94, 2, d1); prost(c, 34, -92, 8, 94, 2, d1); prost(c, -50, -98, 100, 10, 3, d2); c.save(); c.translate(0, -88); c.rotate(Math.sin(t * .8 + i) * .12); const b = cn('#c89a48'); c.fillStyle = b; c.beginPath(); c.moveTo(-9, 4); c.bezierCurveTo(-20, 12, -16, 40, -29, 52); c.lineTo(29, 52); c.bezierCurveTo(16, 40, 20, 12, 9, 4); c.fill(); prost(c, -31, 48, 62, 7, 3, cn('#e0b860')); owal(c, Math.sin(t * .8 + i - .5) * 6, 58, 6, 6, cn('#7a5a28')); c.restore(); owal(c, -20, -99, 16, 4, mech);
  } else { // otwarty kufer ze złotym blaskiem
    c.save(); c.translate(-30, -30); c.rotate(-.75); prost(c, 0, -20, 62, 20, [10, 10, 0, 0], d1); prost(c, 0, -4, 62, 4, 1, cn('#d8a84a')); c.restore(); prost(c, -32, -32, 64, 36, 4, d1); prost(c, -32, -32, 64, 5, 1, cn('#d8a84a')); prost(c, -6, -26, 12, 13, 2, cn('#e8bc5a')); for (let j = 0; j < 6; j++) owal(c, -22 + j * 9, -34 - j % 2 * 4, 6, 4, cn('#ffd86a')); swiatlo(0, -36, 58, '#ffd86a');
    for (let j = 0; j < 3; j++) { const u = (t * .22 + j / 3 + i * .31) % 1; c.globalAlpha = Math.sin(u * 3.14) * .7; owal(c, -16 + j * 15 + Math.sin(u * 8 + j) * 4, -38 - u * 60, 2.4 + u * 2, 2.4 + u * 2, '#e8fbff'); } c.globalAlpha = 1;
  } c.restore();
}
// Balony i klucze gęsi na niebie: trasy ze wspólnego zegara, sama ozdoba; w burzy i śniegu nie latają
const BALONY = [['#e8604f', '#fff0d0', '#ffb84f'], ['#3f9fb8', '#e8fbff', '#ffd86a'], ['#8f6fd0', '#ffe0f0', '#ff9fb8']];
function balony(szer, sy, n, cn) {
  const m = Math.max(0, 1 - ciemno * 2.6) * (pogoda === 'burza' || pogoda === 'snieg' ? 0 : 1), T = zegar() % 1e6; if (m < .03) return; const S = 4200, mod = (a, b) => (a % b + b) % b; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = mod(ziarno(i, 911) * 900 + i * 1400 + T * (5 + i * 1.6) - kam * .13, S) - 160; if (x > szer + 90) continue;
    const r = 24 + ziarno(i, 912) * 15, y = sy * (.26 + ziarno(i, 913) * .2) + Math.sin(T * .22 + i * 2) * 9, K = BALONY[i], pal = Math.max(0, Math.sin(T * .7 + i * 2.3) - .35) / .65; c.save(); c.translate(x, y); c.rotate(Math.sin(T * .3 + i) * .04); c.globalAlpha = m * .92;
    const ksztalt = () => { c.beginPath(); c.moveTo(-r * .3, r * 1.25); c.bezierCurveTo(-r * .5, r * .8, -r, r * .55, -r, 0); c.arc(0, 0, r, Math.PI, 0); c.bezierCurveTo(r, r * .55, r * .5, r * .8, r * .3, r * 1.25); c.closePath(); };
    c.strokeStyle = cn('#6a4a34'); c.lineWidth = 1.2; c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * r * .28, r * 1.22); c.lineTo(q * r * .17, r * 1.72); } c.stroke(); prost(c, -r * .22, r * 1.7, r * .44, r * .34, r * .07, cn('#a8743f')); prost(c, -r * .25, r * 1.67, r * .5, r * .09, r * .04, cn('#7a4f2c'));
    ksztalt(); c.fillStyle = cn(K[0]); c.fill(); c.save(); c.clip(); for (const q of [-.62, 0, .62]) owal(c, q * r, r * .1, r * .15 * (1.3 - Math.abs(q)), r * 1.3, cn(K[1])); c.fillStyle = cn(K[2]); c.fillRect(-r, -r * .08, r * 2, r * .2); c.globalAlpha = m * .22; owal(c, r * .55, r * .2, r * .6, r * 1.3, '#1a1430'); c.globalAlpha = m * .4; owal(c, -r * .42, -r * .5, r * .2, r * .3, '#ffffff', .5); c.restore();
    if (pal > 0) { c.globalAlpha = m * pal; wielokat(c, [[-r * .08, r * 1.5], [0, r * (1.28 - pal * .16)], [r * .08, r * 1.5]], '#ffd86a'); if (BLASK.poziom) BLASK.dodaj(c, () => { BLASK.swiec(c, 0, r * .5, r * 1.7, K[2], pal * (.12 + n * .6)); BLASK.swiec(c, 0, r * 1.4, r * .5, '#ffb84f', pal * .8); }); }
    c.restore();
  }
  if (n < .8) for (let i = 0; i < 2; i++) { // klucz gęsi: prowadzi jedna, reszta macha z opóźnieniem
    const k = i ? -1 : 1, x0 = mod(ziarno(i, 921) * 2000 + i * 2100 + k * T * (26 + i * 5) - kam * .16, S) - 200; if (x0 > szer + 200) continue; const y0 = sy * (.17 + i * .13) + Math.sin(T * .25 + i) * 10;
    c.strokeStyle = cn('#4a5262'); for (let j = 0; j < 9; j++) { const rz = Math.ceil(j / 2), st = j % 2 ? 1 : -1, x = x0 - k * rz * 17, y = y0 + st * rz * 8 + rz * 2 + Math.sin(T * 1.3 + j) * 1.6, w = Math.sin(T * 5.2 - rz * .7 + i); c.globalAlpha = m * (1 - n) * .8; c.lineWidth = 2; c.beginPath(); c.moveTo(x - k * 5, y + 1); c.lineTo(x + k * 7, y - 1); c.stroke(); c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - k * 6, y - 6 * w - 1); c.quadraticCurveTo(x - k * 1, y - 4 * w - 2, x, y); c.quadraticCurveTo(x + k * 1, y - 5 * w - 3, x - k * 4, y - 8 * w - 1); c.stroke(); }
  }
  c.restore();
}
function rosliny(x, i, cn) {
  if (naLadzie(x)) return; const y = dno(x) + 4, z = flora(strefa(x)), q = Math.sin(t * 1.2 + i) * 6; if (y > H / Z * .5 + 60) return; c.lineCap = 'round';
  if (z === 0) { c.strokeStyle = cn(i % 2 ? '#3f8a5a' : '#2c7058'); c.lineWidth = 6; for (let k = -1; k < 2; k++) { c.beginPath(); c.moveTo(x + k * 11, y); c.quadraticCurveTo(x + k * 14 - q, y - 28, x + k * 12 + q, y - 46 - (i * 5 + k * 9) % 24); c.stroke(); } }
  else if (z === 1) { const k = cn(['#ff7d66', '#f5b83d', '#c874c4', '#f79ab0'][i & 3]); if (i % 2) { c.strokeStyle = k; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 46); c.moveTo(x, y - 18); c.quadraticCurveTo(x + 20, y - 22, x + 20, y - 44); c.moveTo(x, y - 26); c.quadraticCurveTo(x - 18, y - 30, x - 18, y - 52); c.stroke(); } else { c.fillStyle = k; c.beginPath(); c.arc(x, y, 27, 3.14, 6.29); c.fill(); owal(c, x - 8, y - 13, 4, 3, '#fff5'); } }
  else if (z === 2) { if (i % 5 === 0) { c.save(); c.translate(x, y); c.rotate(-.35); c.strokeStyle = cn('#4a3b2c'); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -92); c.moveTo(-26, -66); c.lineTo(26, -66); c.stroke(); c.restore(); } else owal(c, x, y, 24, 13 + (i * 3) % 12, cn('#4d574f')); }
  else if (z === 3) { wielokat(c, [[x - 18, y], [x - 6, y - 40 - (i * 11) % 32], [x + 5, y]], cn('#a9dcf0')); wielokat(c, [[x - 2, y], [x + 11, y - 26], [x + 21, y]], cn('#7dbfe0')); }
  else if (z === 4) { wielokat(c, [[x - 23, y], [x - 9, y - 38], [x + 9, y - 38], [x + 23, y]], cn('#34212b')); owal(c, x, y - 38, 9, 3, '#ff8a3a'); for (let k = 0; k < 3; k++) { const u = (t * .4 + k / 3 + i * .37) % 1; c.globalAlpha = (1 - u) * .6; owal(c, x + Math.sin(u * 9 + i) * 7, y - 42 - u * 95, 2 + u * 4, 2 + u * 4, '#ffb27a'); } c.globalAlpha = 1; }
}
// Girlandy lampek między budynkami i dym z kominów: czysta ozdoba, wspólna dla wszystkich wysp
const LAMPKI = ['#ffd24f', '#ff7f6f', '#6fe0c0', '#8fb8ff', '#ff9fe0'];
function komin(c, x, y, cn, nr) {
  prost(c, x - 7, y - 24, 15, 34, 2, cn('#8f5a44')); prost(c, x - 10, y - 28, 21, 7, 2, cn('#6d4234'));
  for (let i = 0; i < 5; i++) { const u = (t * .16 + i / 5 + nr * .37) % 1, a = Math.sin(u * 3.14); c.globalAlpha = a * .32; owal(c, x + u * 34 + Math.sin(t * .7 + i * 2 + nr) * 5 * u, y - 32 - u * 66, 5 + u * 14, 4 + u * 11, cn('#eef2f4')); } c.globalAlpha = 1;
}
// Pływający Targ: barka w Spokojnej Zatoce. Na ladach leżą cztery najnowsze oferty z rynku.
const TARG = 2250, przyTargu = () => S.tryb === 'lodz' && Math.abs(S.x - TARG) < 230; let targOd = -1e9;
// Wędrowna Żółwica: co 10 minut wynurza się na innym zwykłym łowisku; miejsce wynika ze wspólnego zegara. Bez nagród i bez zapisu.
const ZOLW_T = 600, zolwM = new Map(); let zolwOd = -1e9;
function zolwica() {
  const T = zegar(), i = Math.floor(T / ZOLW_T), u = T - i * ZOLW_T;
  if (!zolwM.has(i)) { let x = null; for (let j = 0; j < 40 && x === null; j++) { const s = STREFY[Math.floor(ziarno(i, j, 881) * TAJNE)], q = lerp(s.od + 700, s.do - 700, ziarno(i, j, 882)); let wolne = Math.abs(q - TARG) > 1000; for (let d = -520; d <= 520; d += 80) if (naLadzie(q + d)) wolne = false; if (wolne) x = q; } zolwM.set(i, x); if (zolwM.size > 6) zolwM.delete(zolwM.keys().next().value); }
  const x0 = zolwM.get(i); if (x0 === null) return null;
  return { x: x0 + Math.sin(T * .045) * 210, kier: Math.cos(T * .045) >= 0 ? 1 : -1, w: ogr(Math.min(u, ZOLW_T - u) / 14, 0, 1), T };
}
const przyZolwicy = () => { const q = S.tryb === 'lodz' && zolwica(); return q && q.w > .9 && Math.abs(S.x - q.x) < 210 && Math.abs(vx) < 160; };
function zawolajZolwice() { const q = zolwica(); if (!q) return; S.kier = q.x < S.x ? -1 : 1; zolwOd = t; for (let i = 0; i < 6; i++) serca.push({ kl: -1, x: q.x + q.kier * 150, t0: t + .5 + i * .14, s: i }); if (S.dzwiek) { ton(98, 1.1, .16, 'sine', 0, 147); ton(147, 1.4, .12, 'sine', .55, 110); } toast('Żółwica pamięta cię jeszcze z czasów, gdy byłeś małą wydrą.', 'dobrze', 4000); }
function rysujZolwice(L, P, cn, n) {
  const q = zolwica(); if (!q || q.w <= 0 || q.x < L - 330 || q.x > P + 330) return; const T = q.T, d = t - zolwOd, wita = d > 0 && d < 5 ? Math.sin(d / 5 * 3.14) : 0, y = (1 - q.w) * 170 + Math.sin(T * .7) * 4, sk = cn('#5f9a72'), sk2 = cn('#79b588'), pan = cn('#4a7a58');
  c.save(); c.globalAlpha = 1; c.beginPath(); c.rect(q.x - 330, -420, 660, 424 + Math.sin(T) * 1.5); c.clip(); c.translate(q.x, y); c.scale(q.kier, 1);
  // szyja i głowa
  const gx = 158 + wita * 8, gy = -40 - wita * 34 + Math.sin(T * .9) * 3; c.lineCap = 'round'; c.strokeStyle = sk; c.lineWidth = 38; c.beginPath(); c.moveTo(96, 10); c.quadraticCurveTo(136, 4, gx - 6, gy + 6); c.stroke(); owal(c, gx + 6, gy - 4, 31, 24, sk); owal(c, gx + 18, gy + 3, 21, 14, sk2);
  if (T % 5.3 < .16 || wita > .75) { c.strokeStyle = cn('#24402f'); c.lineWidth = 2.6; c.beginPath(); c.arc(gx + 11, gy - 9, 5, 3.5, 5.9); c.stroke(); } else { owal(c, gx + 11, gy - 9, 5, 5.6, '#ffffff'); owal(c, gx + 12.6, gy - 8.6, 3, 3.8, '#1a1412'); owal(c, gx + 13.6, gy - 10.4, 1.1, 1.1, '#ffffff'); }
  c.strokeStyle = cn('#24402f'); c.lineWidth = 2.4; c.beginPath(); c.arc(gx + 21, gy - 2, 9, .5, 2); c.stroke(); owal(c, gx + 3, gy + 3, 4.6, 3, cn('#e89a8a'));
  // skorupa
  c.fillStyle = pan; c.beginPath(); c.moveTo(-138, 14); c.bezierCurveTo(-130, -104, 118, -112, 132, 14); c.closePath(); c.fill(); c.fillStyle = cn('#a8743f'); c.beginPath(); c.moveTo(-126, 8); c.bezierCurveTo(-116, -90, 106, -98, 120, 8); c.closePath(); c.fill();
  for (const [X, Y, r] of [[-76, -26, 21], [-28, -44, 25], [26, -46, 25], [74, -28, 21], [-2, -8, 21], [-50, 2, 16], [48, 2, 16]]) { wielokat(c, Array.from({ length: 6 }, (_, k) => [X + Math.cos(k * 1.047) * r, Y + Math.sin(k * 1.047) * r * .72]), cn('#c8925a')); wielokat(c, Array.from({ length: 6 }, (_, k) => [X + Math.cos(k * 1.047) * r * .6, Y + Math.sin(k * 1.047) * r * .43]), cn('#dcae78')); }
  // wysepka: trawa, krzywe drzewo, namiocik i latarnia
  c.fillStyle = cn('#6fb35c'); c.beginPath(); c.moveTo(-84, -56); c.quadraticCurveTo(-50, -88, 0, -86); c.quadraticCurveTo(54, -90, 82, -60); c.quadraticCurveTo(40, -70, 0, -69); c.quadraticCurveTo(-44, -70, -84, -56); c.fill(); for (let i = 0; i < 9; i++) { const X = -62 + i * 15, w = Math.sin(T * 1.6 + i) * 3; lamana(c, [[X, -74 - (4 - Math.abs(i - 4)) * 2.4], [X + w, -87 - (4 - Math.abs(i - 4)) * 2.4]], cn('#8fd070'), 2.4); }
  const ch = Math.sin(T * .8) * 4; c.strokeStyle = cn('#7a5234'); c.lineWidth = 9; c.beginPath(); c.moveTo(-34, -78); c.quadraticCurveTo(-46, -112, -26 + ch * .4, -142); c.stroke(); for (const [X, Y, r, k] of [[-50, -146, 24, '#e88fa8'], [-24, -162, 28, '#f4a8bc'], [2, -146, 23, '#e88fa8'], [-26, -140, 22, '#ffc4d2']]) owal(c, X + ch, Y, r, r * .8, cn(k)); for (let i = 0; i < 4; i++) { const u = (T * .16 + i / 4) % 1; c.globalAlpha = 1 - u; owal(c, -30 - u * 60 + Math.sin(T * 2 + i * 2) * 9, -138 + u * 120, 3.4, 2, cn('#ffc4d2'), T + i); } c.globalAlpha = 1;
  wielokat(c, [[18, -82], [40, -118], [64, -80]], cn('#e8683f')); wielokat(c, [[40, -118], [64, -80], [46, -82]], cn('#f4c04f')); wielokat(c, [[33, -82], [40, -102], [47, -82]], n > .4 ? '#ffe08f' : cn('#5a2f28')); prost(c, 74, -102, 3.4, 34, 1, cn('#5a4030')); owal(c, 75.6, -106, 5.4, 6.4, n > .3 ? '#ffe9a0' : cn('#d8c890')); if (n > .2 && BLASK.poziom) BLASK.dodaj(c, () => { BLASK.swiec(c, 75.6, -106, 70, '#ffcf6f', n * .8); BLASK.swiec(c, 40, -92, 46, '#ffb04f', n * .5); });
  // przywitanie: fontanna ze skorupy
  if (wita) for (let i = 0; i < 26; i++) { const u = (d * .9 + i / 26) % 1, A = (ziarno(i, 3, 883) - .5) * 1.5; c.globalAlpha = wita * (1 - u); owal(c, -92 + A * u * 74, -46 - Math.sin(u * 3.14) * 118, 3.6, 4.6, i % 3 ? '#c8f4ff' : '#ffffff'); }
  c.restore(); c.save(); c.globalAlpha = .55 * q.w; c.strokeStyle = '#f2fffb'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const u = (T * .3 + i / 3) % 1; c.globalAlpha = .5 * (1 - u) * q.w; c.beginPath(); c.ellipse(q.x, 4, 146 + u * 90, 5 + u * 6, 0, 0, 3.14); c.stroke(); } c.restore();
}
function rysujTarg(L, P, cn, n) {
  if (TARG + 420 < L || TARG - 420 > P) return;
  if (SIEC.nick && gra && !rynekTrwa && panel !== 'rynek' && performance.now() - targOd > 25000) { targOd = performance.now(); rynekZrob('lista'); }
  const of = rynekD ? rynekD.oferty.slice(0, 4) : [], K = ['#e0563c', '#1f6a70', '#d79a22', '#7a5ac0'], y0 = fala(TARG) * .6; c.save(); c.translate(TARG, y0); c.rotate((fala(TARG + 200) - fala(TARG - 200)) * .0012);
  for (const x of [-250, -85, 85, 250]) { owal(c, x, 9, 66, 17, cn('#8a5a34')); owal(c, x, 5, 62, 12, cn('#a87748')); }
  prost(c, -326, -20, 652, 24, 6, cn('#7a4f2e')); prost(c, -330, -26, 660, 10, 4, cn('#c99560')); c.fillStyle = cn('#a87748'); for (let i = 0; i < 16; i++) c.fillRect(-318 + i * 42, -25, 2, 8);
  for (let i = 0; i < 4; i++) {
    const x = -234 + i * 156, k = cn(K[i]), q = of[i];
    for (const d of [-60, 55]) prost(c, x + d, -132, 5, 108, 2, cn('#5a3f2b')); prost(c, x - 58, -124, 116, 60, 2, cn('#4b3222'));
    if (q) { const o = q.rzecz, t0 = katR(o), e = t0 === 'ryby' ? o.ryby[0] : t0 === 'przynety' ? null : o[t0][0]; c.save();
      if (t0 === 'ryby') rysujRybe(c, RYBA[e.f], x, -92, 74, t + i, { mut: e.m }); else if (t0 === 'wedki') { c.translate(x - 34, -72); c.rotate(-.35); c.scale(.62, .62); rysujWedke(c, e, 0, t); } else if (t0 === 'kompani') rysujKompana(c, e, x, -68, 1, t, false); else if (t0 === 'lodzie') { c.translate(x, -82); c.scale(.55, .55); rysujLodz(c, e, 0, 0, 1, t, false); rysujLodz(c, e, 0, 0, 1, t, true); } else prost(c, x - 16, -98, 32, 30, 5, cn('#e8b04a'));
      c.restore(); const cena = q.za ? 'zamiana' : kasa(q.kasa); c.font = '800 13px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; const w = c.measureText(tl(cena)).width + 16; prost(c, x - w / 2, -60, w, 19, 5, '#fff1d2'); c.fillStyle = '#10333a'; c.fillText(cena, x, -46);
    } else for (let j = 0; j < 3; j++) owal(c, x - 28 + j * 28, -72, 11, 9, cn(['#e8b04a', '#8fd06f', '#ff8f7f'][(i + j) % 3]));
    prost(c, x - 64, -42, 128, 20, 3, cn('#a87748')); prost(c, x - 66, -46, 132, 6, 3, cn('#d8a46c'));
    if (q) { c.font = '800 12px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff1d2'; bezTlumaczenia(() => c.fillText(q.kto, x, -28)); }
    if (n > .1) { owal(c, x, -119, 6, 7, '#ffe9a8'); if (BLASK.poziom) BLASK.dodaj(c, () => { BLASK.swiec(c, x, -112, 92, '#ffc05f', n * .75); BLASK.swiec(c, x, -40, 80, '#ff9f4f', n * .3, 34); }); else { const m = c.globalAlpha; c.globalAlpha = n * .22; owal(c, x, -95, 56, 36, '#ffd977'); c.globalAlpha = m; } }
    for (let j = 0; j < 8; j++) { const X = x - 72 + j * 18, f = Math.sin(t * 1.7 + j * .7 + i) * 1.5, kj = j % 2 ? cn('#fff1d2') : k; wielokat(c, [[X + 6, -152], [X + 15, -152], [X + 18, -128 + f], [X, -128 + f]], kj); owal(c, X + 9, -128 + f, 9, 6, kj); }
  }
  c.strokeStyle = cn('#5a3f2b'); c.lineWidth = 5; c.beginPath(); c.moveTo(0, -152); c.lineTo(0, -196); c.stroke(); prost(c, -74, -222, 148, 32, 8, cn('#a87748')); prost(c, -69, -217, 138, 22, 6, '#fff1d2'); c.fillStyle = '#10333a'; c.font = '800 17px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('Pływający Targ', 0, -200);
  for (let i = 0; i <= 24; i++) { const u = i / 24, x = -308 + u * 616, y = -160 + Math.abs(Math.sin(u * 3.1416 * 4)) * 15 + Math.sin(t + i) * 1, k = LAMPKI[i % LAMPKI.length]; owal(c, x, y, 3.6, 4.4, k); if (n > .15 && BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, x, y, 20, k, n * (.6 + .3 * Math.sin(t * 2 + i)))); }
  c.restore();
}
// Więcierze: kosz z przynętą zostaje na łowisku, a ryby wpadają same. Numer kosza to sekunda, w której stanął.
const wiecRyb = q => ogr(Math.floor((zegar() - q.nr) / WIEC_CO), 0, WIEC_RYB);
function czemuNieWiec() { return S.wiec.length >= WIEC_MAX ? 'Masz już 3 więcierze na wodzie.' : !S.przyneta || !S.przynety[S.przyneta] ? 'Potrzebujesz przynęty.' : S.tryb !== 'lodz' || gosc || naLadzie(S.x) || R.st !== 'spokoj' ? 'Wypłyń swoją łodzią na otwartą wodę.' : S.wiec.some(q => Math.abs(q.x - S.x) < 160) ? 'Za blisko innego więcierza.' : Math.abs(S.x - TARG) < 420 ? 'Za blisko Targu.' : ''; }
function postawWiec() {
  const zle = czemuNieWiec(); if (zle) { toast(zle, 'zle'); return; } const p = S.przyneta; if (!--S.przynety[p]) { delete S.przynety[p]; S.przyneta = Object.keys(S.przynety)[0] || null; }
  S.wiec.push({ nr: Math.floor(zegar()), x: Math.round(S.x), p }); bryzg(S.x, 0, 22); dz('plusk'); toast('Więcierz stoi. Pierwsza ryba za 4 minuty.', 'dobrze'); zapisz();
}
function wyciagnijWiec(nr) {
  const q = S.wiec.find(w => w.nr === nr); if (!q) return; const n = wiecRyb(q), z = strefa(q.x); if (!n) { toast('Jeszcze pusty. Daj mu chwilę.'); return; }
  const okol = { p: null, i: S.wedka, k: S.kompan || null, d: [S.danie && S.danie.id], e: wydL.map(w => w.id) }, szcz = PRZYNETY[q.p].szcz, l = [];
  for (let j = 0; j < n; j++) { const f = losujRybe(q.x, szcz, ziarno(q.nr, j, 91), 3), w = lerp(f.kg[0], f.kg[1], ziarno(q.nr, j, 92)), v = wartosc(f, w, null, false), y = S.atlas[f.id]; zap('r', nr, f.id, w, v, null, false, 'wiec', okol); S.siatka.push({ f: f.id, w, v, m: null, o: false, z: false }); S.zlowione++; S.atlas[f.id] = { n: (y ? y.n : 0) + 1, w: Math.max(w, y ? y.w : 0) }; l.push(f.n); }
  S.wiec = S.wiec.filter(w => w !== q); bryzg(q.x, 0, 34, '#e9fbf6', 1.5); wstrzas(.3); dz('plusk'); dz('kasa'); toast('Z więcierza: ' + l.join(', ') + '.', 'dobrze', 5000); osiagniecia(); hud(); zapisz();
}
function rysujWiec(x, ile, cn, n, moj) {
  const y = fala(x), g = 74 + Math.sin(t * .9 + x) * 4; c.save(); c.translate(x, 0); c.strokeStyle = cn('#d8c8a0'); c.lineWidth = 2; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(7, g * .5, 0, g - 20); c.stroke();
  c.globalAlpha = moj ? .92 : .5; prost(c, -34, g - 20, 68, 42, 14, cn('#6a4a2c')); prost(c, -30, g - 16, 60, 34, 11, cn('#2f3f3a')); for (let i = 0; i < ile; i++) { c.save(); c.beginPath(); c.roundRect(-30, g - 16, 60, 34, 11); c.clip(); owal(c, -18 + i % 3 * 18 + Math.sin(t * 2 + i) * 3, g - 6 + (i > 2 ? 13 : 0), 8, 4, cn(['#8fd0e8', '#ffb06f', '#c8e08f'][i % 3])); c.restore(); }
  c.strokeStyle = cn('#b8905a'); c.lineWidth = 2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 13, g - 19); c.lineTo(i * 13, g + 21); c.stroke(); } c.beginPath(); c.moveTo(-33, g + 1); c.lineTo(33, g + 1); c.stroke(); c.globalAlpha = 1;
  c.translate(0, y); c.rotate(Math.sin(t * 1.4 + x) * .1); prost(c, -2, -44, 4, 40, 2, cn('#5a3f2b')); wielokat(c, [[2, -44], [24 + Math.sin(t * 4) * 2, -37], [2, -29]], cn(moj ? '#ff6a4d' : '#8fa8b8')); owal(c, 0, -3, 15, 11, cn('#ff8f3f')); prost(c, -15, -6, 30, 6, 2, cn('#fff1d2'));
  if (moj && ile >= WIEC_RYB) { const u = Math.sin(t * 5) * 3; c.font = '800 24px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#10333a'; c.strokeText('!', 0, -54 + u); c.fillStyle = '#ffd24f'; c.fillText('!', 0, -54 + u); } c.restore();
}
function oknoWiec() {
  const zle = czemuNieWiec();
  return `<p>Postaw kosz z przynętą i łów dalej. Co 4 minuty wpada jedna ryba, a mieści się ich 6. Potem podpłyń i naciśnij E. Lepsza przynęta daje rzadsze ryby.</p><div class="wiersz"><b>Na wodzie: ${S.wiec.length} z ${WIEC_MAX}</b><div class="pasek"><span>${zle || 'Przynęta: ' + PRZYNETY[S.przyneta].n}</span>${guzik('postawWiec', 0, 'Postaw tutaj', !!zle)}</div></div>` + S.wiec.map(q => { const n = wiecRyb(q), zost = Math.max(0, WIEC_CO - (zegar() - q.nr) % WIEC_CO); return `<div class="wiersz zobr"><canvas width="300" height="150" data-mapa="${strefa(q.x)}"></canvas><b>${STREFY[strefa(q.x)].n}</b><div class="post"><s style="width:${n / WIEC_RYB * 100}%"></s></div><span>Ryby: ${n} z ${WIEC_RYB}. ${n >= WIEC_RYB ? 'Pełny!' : 'Następna za ' + mmss(zost) + '.'}</span></div>`; }).join('');
}
// Odliczanie na niebie: ostatnia minuta, a po północy rok i dodatkowe fajerwerki
let ostOdl = null;
// Tęcza świeci przez całą „tęczową” pogodę i przez 40 sekund po każdym deszczu
let teczaOd = -99, mokroB = false, teczaS = 0, teczaT = 0;
function silaTeczy() {
  const m = pogoda === 'deszcz' || pogoda === 'burza'; if (mokroB && !m && !STREFY[strefa(S.x)].pog) teczaOd = t; mokroB = m;
  const cel = pogoda === 'tecza' ? 1 : !m && t - teczaOd < 40 ? .75 : 0, d = Math.min(.1, Math.max(0, t - teczaT)); teczaT = t; teczaS += (cel - teczaS) * Math.min(1, d * .7); return teczaS;
}
function rysujNowyRok({ q, r }, szer, sy, wys) {
  const i = Math.ceil(-q), po = q >= 0, u = po ? Math.min(1, q * 2.5) : 1 - (i + q), x = szer / 2, pod = wys - sy;
  if (!po && q > -60 || po && q < 25) { const s = po ? String(r) : String(i), R = Math.min(pod * (po ? .42 : i <= 10 ? .5 : .26), szer * .26) * (po ? .4 + u * .6 + Math.sin(q * 3) * .02 : 1.25 - u * .25); const y = sy + pod * .16 + R * .72; c.save(); c.textAlign = 'center'; c.lineJoin = 'round'; c.globalAlpha = po ? Math.min(1, 25 - q) : i <= 10 ? 1 : .85; c.font = '800 ' + Math.round(R) + 'px "Baloo 2","Arial Black",sans-serif'; c.lineWidth = R * .13; c.strokeStyle = '#1a1440'; c.strokeText(s, x, y); c.fillStyle = po ? '#ffd24f' : i <= 10 ? ['#ff7f9f', '#ffc85f', '#8fe0a0', '#7fc8ff', '#c89fff'][i % 5] : '#fff1d2'; c.fillText(s, x, y); if (po) { c.font = '800 ' + Math.round(R * .24) + 'px "Baloo 2","Arial Black",sans-serif'; c.lineWidth = R * .05; c.strokeText('Szczęśliwego Nowego Roku!', x, y + R * .34); c.fillStyle = '#ffffff'; c.fillText('Szczęśliwego Nowego Roku!', x, y + R * .34); } c.restore(); }
  const z = po ? 0 : i; if (z !== ostOdl) { const byl = ostOdl; ostOdl = z; if (byl === null || !gra) return; if (z > 0 && z <= 10 && S.dzwiek) ton(z <= 3 ? 880 : 660, .16, .09, 'triangle'); if (!z && byl === 1) { wstrzas(.8); dz('zdobycz', 5); gestW = null; zrobGest('radosc'); } }
}
function girlandy(c, w, L, P, cn, n) {
  const hak = ([q, x]) => q === 'oltarz' ? [x + 2, x + 42, -138] : q === 'mistrz' ? [x - 12, x + 76, -124] : [x - 50, x + 94, -134];
  const st = [...w.st].sort((a, b) => a[1] - b[1]), swieci = n > .15;
  for (let i = 0; i + 1 < st.length; i++) {
    const a = hak(st[i]), b = hak(st[i + 1]), x0 = a[1], x1 = b[0], d = x1 - x0; if (d < 40 || d > 420 || x1 < L - 20 || x0 > P + 20) continue;
    const zw = Math.min(30, d * .2) + Math.sin(t * .8 + i) * 2, py = u => a[2] + (b[2] - a[2]) * u + 4 * zw * u * (1 - u), ile = Math.max(3, Math.round(d / 19)), pk = [];
    for (let j = 1; j < ile; j++) { const u = j / ile; pk.push([x0 + d * u + Math.sin(t * 1.3 + j) * 1.2, py(u) + 6, LAMPKI[(j + i) % LAMPKI.length], swieci ? .7 + .3 * Math.sin(t * 2.2 + j * 1.9) : 0]); }
    c.strokeStyle = cn('#2c2530'); c.lineWidth = 1.6; c.beginPath(); for (let j = 0; j <= 14; j++) c.lineTo(x0 + d * j / 14, py(j / 14)); c.stroke();
    if (swieci) BLASK.dodaj(c, () => { for (const [x, y, k, m] of pk) BLASK.swiec(c, x, y, 20, k, m * n * .75); });
    for (const [x, y, k] of pk) { prost(c, x - 1.5, y - 7, 3, 4, 0, cn('#2c2530')); owal(c, x, y, 3.4, 4.4, swieci ? k : cn(k)); if (swieci) owal(c, x - .8, y - 1, 1.3, 1.7, '#fffbe8'); }
  }
}
function wyspa(w, nr, L, P, cn, n, wg, cg, dol) {
  const T = { trawa: ['#6fae5c', '#8a6a45', '#5d4631'], piasek: ['#f3d79a', '#d6ab6c', '#a77e4b'], skala: ['#7f8d80', '#626b6e', '#454d53'], lod: ['#f4fbff', '#a9d4e8', '#6fa8c8'], lawa: ['#54414a', '#3e2c36', '#271a24'], krysztal: ['#e8b8f0', '#a878c8', '#744a98'], grzyb: ['#8fb84f', '#6f5a38', '#4a3b25'], gwiazda: ['#8f86e8', '#4f479f', '#322c70'], wierzba: ['#c8b07f', '#8f6f78', '#5f4a60'], lustro: ['#e8f4fa', '#9fb8d0', '#6f88a8'], swietlik: ['#4f8f6f', '#33504a', '#1f3436'], ksiazki: ['#d8b070', '#7f5a48', '#533a38'], ...KOLORY_WYSP }[w.typ].map(cn);
  // pomosty
  const pom = (a, b) => { for (let x = a + 12; x < b; x += 62) { if (x < L - 9 || x > P) continue; c.fillStyle = cn('#5a3f2b'); c.fillRect(x, -34, 9, 34); c.fillStyle = cg('#5a3f2b'); c.fillRect(x, 0, 9, Math.min(dol, dno(x) + 26)); } c.fillStyle = cn('#a87748'); c.fillRect(a - 4, -35, b - a + 8, 9); c.fillStyle = cn('#c99560'); c.fillRect(a - 4, -35, b - a + 8, 3); };
  if (w.p0 !== null) pom(w.p0, w.x0 + 30); pom(w.x1 - 30, w.p1);
  const a = Math.max(w.x0, L - 60), bl = BLASK.poziom, ksz = d => { c.beginPath(); if (bl) c.moveTo(w.x0 - 26, -8); else { c.moveTo(w.x0 - 70, 900); c.quadraticCurveTo(w.x0 - 20, 120, w.x0 - 26, -8); } c.quadraticCurveTo(w.x0 - 8, -34 + d, w.x0 + 25, -39 + d); c.lineTo(w.x0 + 90, -52 + d); c.lineTo(w.x1 - 90, -52 + d); c.lineTo(w.x1 - 25, -39 + d); c.quadraticCurveTo(w.x1 + 8, -34 + d, w.x1 + 26, -8); if (bl) BLASK.obrysWyspy(c, w, nr); else c.quadraticCurveTo(w.x1 + 20, 120, w.x1 + 70, 900); c.closePath(); }, eW = { c, w, nr, L, P, dol, t, n, k1: T[1], k2: T[2], wg };
  // ozdoby za budynkami
  for (let x = w.x0 + 80; x < w.x1 - 50; x += 128) if (x > a - 120 && x < P + 120 && !w.st.some(q => Math.abs(q[1] - x) < 92)) drzewo(w.typ, x, -49, cn);
  ksz(0); c.fillStyle = T[1]; c.fill(); c.save(); ksz(0); c.clip(); if (bl) BLASK.skarpa(eW); else for (let i = 0; i < 9; i++) owal(c, w.x0 + ((i * 397) % (w.x1 - w.x0)), 30 + (i * 53) % 210, 60, 17, T[2]);
  c.fillStyle = bl && w.typ !== 'lawa' ? mieszaj(T[0], cn('#f2f8ff'), biel * .85) : T[0]; c.beginPath(); c.moveTo(w.x0 - 60, -80); c.lineTo(w.x1 + 60, -80); c.lineTo(w.x1 + 60, -26); for (let x = w.x1 + 40; x > w.x0 - 60; x -= 22) c.quadraticCurveTo(x + 11, -22 + Math.sin(x) * 5, x, -32); c.closePath(); c.fill();
  if (!bl) { // cień w głębi i kolor wody w jednej warstwie
    const X = Math.max(L, w.x0 - 80), V = Math.min(P, w.x1 + 80), q = c.createLinearGradient(0, 0, 0, 330); q.addColorStop(0, wg + '6b'); q.addColorStop(1, mieszaj(wg, '#0a1220', .48) + 'cf'); c.fillStyle = q; c.fillRect(X, 0, V - X, dol); }
  if (!bl) { c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.globalAlpha = .18; c.strokeStyle = k % 2 ? '#fff' : '#000'; c.beginPath(); for (let x = Math.max(w.x0 - 40, L); x < Math.min(w.x1 + 60, P); x += 24) c.lineTo(x, 22 + k * 62 + Math.sin(x * .011 + k * 2) * 13); c.stroke(); } } c.globalAlpha = 1; c.restore(); if (bl) BLASK.polki(eW);
  const zyw = { trawa: 1, grzyb: 1, wierzba: 1, swietlik: 1, piasek: 1 }[w.typ]; if (zyw) for (let x = w.x0 + 95, i = 0; x < w.x1 - 90; x += 17, i++) if (x > L && x < P) { const q = Math.sin(t * 1.6 + x * .05) * 2.5; c.strokeStyle = mieszaj(T[0], '#1f4030', .25); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 2, -50); c.lineTo(x - 5 + q, -58 - i % 3 * 2); c.moveTo(x + 1, -50); c.lineTo(x + 3 + q, -60 - i % 4 * 2); c.stroke(); if (i % 5 === 2) { owal(c, x + 3 + q, -63 - i % 4 * 2, 3.4, 3.4, cn(['#ffd24f', '#ff8fb0', '#fff', '#b08fff'][i % 4])); owal(c, x + 3 + q, -63 - i % 4 * 2, 1.3, 1.3, cn('#d97a1f')); } }
  if (bl) for (const [q, x] of w.st) if (x > L - 160 && x < P + 120 && (q === 'skup' || q === 'lodzie')) komin(c, x + 50, -172, cn, x % 7);
  for (const [q, x] of w.st) if (x > L - 120 && x < P + 120) { if (q !== 'mistrz') rysujBudynek(c, q, x + 22, -51, t, n); else { prost(c, x - 6, -122, 5, 72, 2, cn('#5a3f2b')); prost(c, x + 66, -122, 5, 72, 2, cn('#5a3f2b')); prost(c, x - 14, -126, 92, 50, 5, cn('#a87748')); for (let i = 0; i < 3; i++) prost(c, x - 6 + i * 27, -119, 22, 30 + i % 2 * 6, 2, cn('#fff1d2')); } rysujSprzedawce(c, STACJE[q].kto, x - 54, -51, t); }
  if (bl && biel > .03 && w.typ !== 'lawa') for (const [q, x] of w.st) if (x > L - 160 && x < P + 120) { if (q === 'oltarz') BLASK.czapa(c, x - 2, x + 44, -147, 9, biel); else if (q === 'mistrz') BLASK.czapa(c, x - 14, x + 78, -126, 10, biel); else { BLASK.czapa(c, x - 30, x + 68, -179, 13, biel); if (q !== 'sklep') BLASK.czapa(c, x + 40, x + 61, -200, 7, biel); } }
  if (bl) girlandy(c, w, L, P, cn, n);
  if (nr < TAJNE && pocztaX(nr) > L - 80 && pocztaX(nr) < P + 80) rysujSkrzynke(c, nr, t, cn);
  if (!spokojnie) zycieWyspy(w, L, P, n, cn);
  if (w === WYSPY[0] && OGNISKO > L - 260 && OGNISKO < P + 260) rysujOgnisko(OGNISKO, -51, ogien(), cn);
  // latarnie na pomoście
  for (const x of [w.p0, w.p1]) if (x !== null) { c.fillStyle = cn('#33434a'); c.fillRect(x - 3, -92, 5, 58); if (n > .1) { if (BLASK.poziom) BLASK.dodaj(c, () => BLASK.swiec(c, x, -98, 78, '#ffc05f', n * .8)); else { c.globalAlpha = n * .28; owal(c, x, -98, 40, 40, '#ffd977'); } c.globalAlpha = 1; } prost(c, x - 8, -107, 15, 17, 4, n > .1 ? '#ffd977' : '#dfe9e4'); }
}
function drzewo(typ, x, y, cn) {
  if (DRZEWA[typ]) { DRZEWA[typ](c, x, y, cn, t); return; } const q = Math.sin(t + x) * 1.5;
  if (typ === 'trawa') { c.fillStyle = cn('#6d4a30'); c.fillRect(x - 5, y - 58, 10, 60); owal(c, x + q, y - 84, 36, 33, cn('#3f8a5a')); owal(c, x - 23 + q, y - 66, 23, 20, cn('#357a50')); owal(c, x + 11 + q, y - 97, 20, 17, cn('#5ba76a')); }
  else if (typ === 'piasek') { c.strokeStyle = cn('#a87748'); c.lineWidth = 9; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 5, y - 55, x + 22, y - 98); c.stroke(); for (let i = 0; i < 6; i++) { c.save(); c.translate(x + 22, y - 98); c.rotate(-2.9 + i * .56 + q * .02); owal(c, 26, 0, 29, 7, cn(i % 2 ? '#3d9a68' : '#2f8160')); c.restore(); } }
  else if (typ === 'skala') { wielokat(c, [[x - 32, y + 4], [x - 20, y - 56], [x + 5, y - 82], [x + 27, y - 32], [x + 34, y + 4]], cn('#6a7578')); wielokat(c, [[x + 5, y - 82], [x + 27, y - 32], [x + 34, y + 4], [x + 4, y + 4]], cn('#505a60')); }
  else if (typ === 'wierzba') { c.strokeStyle = cn('#6d4a4a'); c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x - 9, y - 50, x + 5, y - 88); c.stroke(); owal(c, x + 5, y - 94, 46, 26, cn('#e08fa8')); owal(c, x - 14, y - 102, 26, 18, cn('#f0a8b8')); c.strokeStyle = cn('#d87f9f'); c.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = x - 36 + i * 10; c.beginPath(); c.moveTo(a, y - 90); c.quadraticCurveTo(a + q * 2, y - 60, a + q * 3, y - 36 - i % 3 * 9); c.stroke(); } }
  else if (typ === 'lustro') { prost(c, x - 27, y - 98, 54, 102, [27, 27, 4, 4], cn('#d8b050')); prost(c, x - 21, y - 92, 42, 92, [21, 21, 2, 2], cn('#a8d8e8')); c.globalAlpha = .6; wielokat(c, [[x - 14, y - 20], [x + 8, y - 84], [x + 16, y - 78], [x - 6, y - 12]], '#fff'); c.globalAlpha = 1; }
  else if (typ === 'swietlik') { prost(c, x - 16, y - 46, 32, 50, 5, cn('#5f4a38')); owal(c, x, y - 46, 16, 6, cn('#a88a60')); for (const [a, h] of [[-24, 26], [22, 36], [2, 74]]) { prost(c, x + a - 3, y - h, 6, h, 3, '#d8e8b0'); c.globalAlpha = .25; owal(c, x + a, y - h, 25, 20, '#d8ff6f'); c.globalAlpha = 1; c.fillStyle = '#a8e05f'; c.beginPath(); c.arc(x + a, y - h + 3, 14, 3.14, 6.29); c.fill(); } }
  else if (typ === 'ksiazki') { let h = 0; for (let i = 0; i < 7; i++) { const g = 11 + i * 5 % 7, w2 = 58 - i * 3, o = Math.sin(i * 4 + x) * 7; prost(c, x - w2 / 2 + o, y + 4 - h - g, w2, g, 2, cn(['#a8443f', '#3f6f7f', '#c89040', '#5f4a7f'][i % 4])); prost(c, x + w2 / 2 + o - 6, y + 6 - h - g, 6, g - 4, 0, cn('#fff1d2')); h += g; } }
  else if (typ === 'krysztal') { for (const [d, h, k, k2] of [[-20, 62, '#d08cf0', '#a05cc8'], [16, 74, '#ff9fd8', '#d06cb0'], [-2, 104, '#c0b0ff', '#8f7ae0']]) { wielokat(c, [[x + d - 13, y + 4], [x + d - 13, y - h + 20], [x + d, y - h], [x + d, y + 4]], cn(k)); wielokat(c, [[x + d, y + 4], [x + d, y - h], [x + d + 13, y - h + 20], [x + d + 13, y + 4]], cn(k2)); } }
  else if (typ === 'grzyb') { prost(c, x - 9, y - 66, 18, 70, 7, cn('#f3e6c8')); c.fillStyle = cn('#d8503f'); c.beginPath(); c.moveTo(x - 46, y - 58); c.bezierCurveTo(x - 42, y - 118, x + 42, y - 118, x + 46, y - 58); c.quadraticCurveTo(x, y - 46, x - 46, y - 58); c.fill(); for (const [a, b, q2] of [[-22, -76, 7], [4, -92, 8], [26, -72, 6]]) owal(c, x + a, y + b, q2, q2 * .8, cn('#fff5e0')); }
  else if (typ === 'gwiazda') { c.fillStyle = cn('#5f55b8'); c.fillRect(x - 3, y - 70, 6, 74); const h = y - 88 + Math.sin(t + x) * 4, p = []; for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, l = i % 2 ? 12 : 28; p.push([x + Math.cos(a) * l, h + Math.sin(a) * l]); } c.globalAlpha = .25; owal(c, x, h, 40, 40, '#fff3a0'); c.globalAlpha = 1; wielokat(c, p, '#ffe07a'); }
  else if (typ === 'lod') { wielokat(c, [[x - 27, y + 4], [x - 9, y - 90], [x + 3, y - 65], [x + 27, y + 4]], cn('#c9ecf9')); wielokat(c, [[x - 9, y - 90], [x + 3, y - 65], [x + 27, y + 4], [x, y + 4]], cn('#8cc6e2')); }
  else { wielokat(c, [[x - 48, y + 4], [x - 15, y - 88], [x + 15, y - 88], [x + 48, y + 4]], cn('#3b2933')); wielokat(c, [[x + 3, y - 88], [x + 15, y - 88], [x + 48, y + 4], [x + 11, y + 4]], cn('#281b25')); wielokat(c, [[x - 15, y - 88], [x + 15, y - 88], [x + 6, y - 64], [x + 1, y - 38], [x - 5, y - 68]], '#ff7a3a'); }
}
// Cięcia wędki widać prosto na rybie na pasku: ostrze przelatuje, zostaje jasna rysa, co trzeci cios szału to krzyż
const cieciaPaska = () => efekty.flatMap(e => e.id === 'szal' ? [{ u: e.t / .42, s: e.s, nr: e.nr || 1, v: e.v }] : e.id === 'ciecia' ? POKAZY.ciecia.kiedy.map((k, i) => ({ u: (e.t - k + .04) / .26, s: (e.s + i * .37) % 1, nr: 1, v: e.v })) : e.id === 'odliczanie' ? POKAZY.odliczanie.kiedy.map((k, i) => ({ u: (e.t - k + .04) / .36, s: (e.s + i * .37) % 1, nr: i === 6 ? 3 : 1, v: i === 6 ? e.v * 3 : e.v })) : []).filter(q => q.u >= 0 && q.u < 1);
function rysujCiecie(x, y, q) {
  const duze = q.nr % 3 === 0, L = duze ? 62 : 46, lot = Math.min(1, q.u / .3), zan = 1 - Math.max(0, (q.u - .3) / .7), kol = TECZA[Math.floor(q.s * 7)];
  for (const kat of duze ? [-.8, .8] : [(q.s < .5 ? -1 : 1) * (.45 + q.s * .7)]) {
    c.save(); c.translate(x, y); c.rotate(kat); const a = -L, b = -L + 2 * L * lot;
    for (const [g, k, m] of [[duze ? 15 : 11, kol, .55], [duze ? 7 : 5, '#ffffff', 1]]) { c.globalAlpha = zan * m; c.fillStyle = k; c.beginPath(); c.moveTo(a, 0); c.quadraticCurveTo((a + b) / 2, -g * zan, b, 0); c.quadraticCurveTo((a + b) / 2, g * zan * .5, a, 0); c.fill(); }
    if (!spokojnie) for (let i = 0; i < 5; i++) { const w = (i - 2) * L * .36; c.globalAlpha = zan; owal(c, w + q.u * w * .5, (i % 2 ? 1 : -1) * q.u * 30, 3 * zan, 3 * zan, i % 2 ? '#ffffff' : kol); }
    c.restore();
  }
  c.globalAlpha = 1;
}
// Tor holu jako woda: ciemna toń, dwie fale i bąbelki
function wodaToru(x, y, s, h, kol) {
  const m = spokojnie ? 0 : t, w = STREFY[strefa(S.x)].woda, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mieszaj(w[0], '#0a2733', .55)); g.addColorStop(1, mieszaj(w[1], '#061a24', .6)); c.fillStyle = g; c.fillRect(x, y, s, h);
  for (const [dy, v, a] of [[13, 1.3, '#ffffff14'], [25, -1, '#ffffff10']]) { c.fillStyle = a; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= s; i += 16) c.lineTo(x + i, y + dy + Math.sin(i * .028 + m * v) * 4); c.lineTo(x + s, y + h); c.fill(); }
  for (let i = 0; i < 9; i++) { const u = (m * (.25 + i % 3 * .1) + i * .37) % 1; c.globalAlpha = .35 * Math.sin(u * 3.14); owal(c, x + s * ((i * .113 + .06) % 1) + Math.sin(m * 2 + i) * 4, y + h * (1 - u), 2 + i % 3, 2 + i % 3, i % 2 ? '#ffffff' : kol); } c.globalAlpha = 1;
}
// Hol: prosty pasek. Trzymanie przesuwa pole w prawo, puszczenie w lewo.
function wskaznik() {
  const s = Math.min(W - 32, 640), h = 46, x = (W - s) / 2, y = H - Math.max(118, H * .2), rz = RZADKOSCI[R.f.r], wx = v => x + v * s;
  prost(c, x - 12, y - 46, s + 24, h + 104, 18, '#10333af2');
  c.font = '800 19px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'left'; c.fillStyle = rz.k; c.fillText(R.boss ? R.f.n + ', faza ' + R.faza + ' z 3' : rz.n + ', ' + STYLE[R.styl].n, x, y - 17);
  c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText((pomocnicy().length ? 'Pomoc +' + pomocnicy().length * 10 + '%   ' : '') + (R.przysp > 1.05 ? 'Hol ×' + (holX() * R.przysp).toFixed(1).replace('.', ',') + '   ' : '') + Math.round(ogr(R.ps, 0, 1) * 100) + '%', x + s, y - 17);
  c.save(); c.beginPath(); c.roundRect(x, y, s, h, 12); c.clip(); if (BLASK.poziom) wodaToru(x, y, s, h, rz.k); else { c.fillStyle = '#fff1d2'; c.fillRect(x, y, s, h); }
  const l = wx(R.pole - R.szer / 2), d = R.szer * s; if (R.przysp > 1.05) { const g = c.createLinearGradient(l, 0, l + d, 0); for (let i = 0; i < 7; i++) g.addColorStop(i / 6, TECZA[(i + Math.floor(t * 5)) % 7]); c.fillStyle = g; } else c.fillStyle = R.w_polu ? '#37c98b' : '#ff6a4d'; c.fillRect(l, y, d, h); c.fillStyle = '#ffffff55'; c.fillRect(l, y, d, 8);
  if (BLASK.poziom) { // wypukłe pole, cień pod górną krawędzią i smuga światła, gdy ryba jest w polu
    let g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#10333a4d'); g.addColorStop(.2, '#10333a00'); g.addColorStop(.75, '#10333a00'); g.addColorStop(1, '#10333a33'); c.fillStyle = g; c.fillRect(x, y, s, h);
    if (R.w_polu && !spokojnie) { const q = l + (t * .9 % 1) * (d + 80) - 80; g = c.createLinearGradient(q, 0, q + 80, 0); g.addColorStop(0, '#ffffff00'); g.addColorStop(.5, '#ffffff80'); g.addColorStop(1, '#ffffff00'); c.save(); c.beginPath(); c.rect(l, y, d, h); c.clip(); c.fillStyle = g; c.fillRect(q, y, 80, h); c.restore(); }
    c.fillStyle = '#ffffffb0'; c.fillRect(l, y, 3, h); c.fillRect(l + d - 3, y, 3, h);
  } c.restore();
  if (BLASK.poziom) { c.strokeStyle = rz.k; c.globalAlpha = .85; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, s, h, 12); c.stroke(); c.globalAlpha = 1; if (R.f.r > 2) BLASK.dodaj(c, () => BLASK.swiec(c, wx(R.ryba), y + h / 2, 46 + R.f.r * 6 + (spokojnie ? 0 : Math.sin(t * 5) * 5), rz.k, .55)); }
  if (R.perla) { const px = wx(R.perla.x), py = y + h / 2, u = R.perla.t / PERLA_T; c.strokeStyle = '#e0609f'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 15, -1.57, -1.57 + 6.283 * u); c.stroke(); owal(c, px, py, 10, 10, '#f3b8d2'); owal(c, px, py, 8.6, 8.6, '#fff4fa'); owal(c, px - 3, py - 3, 2.8, 2.8, '#ffffff'); owal(c, px + 2.5, py + 3, 3, 2, '#f6cfe2'); }
  if (R.styl === 'pilka' && !R.boss && R.kier) { const ax = wx(R.ryba), ay = y + h / 2; c.strokeStyle = '#ffd24f'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < 1 + (R.odb || 0); i++) { const X = ax + R.kier * (34 + i * 13); if (X < x + 6 || X > x + s - 6) break; c.globalAlpha = .45 + .5 * Math.max(0, Math.sin(t * 10 - i)); c.beginPath(); c.moveTo(X - R.kier * 4, ay - 8); c.lineTo(X + R.kier * 4, ay); c.lineTo(X - R.kier * 4, ay + 8); c.stroke(); } c.globalAlpha = 1; }
  if (R.styl === 'kurier' && !R.boss && R.adres !== undefined) { const ax = wx(R.adres), ay = y + h / 2; c.globalAlpha = R.jedzie ? .55 : .75 + .25 * Math.sin(t * 9); c.strokeStyle = '#ffd24f'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(wx(R.ryba), ay); c.lineTo(ax, ay); c.stroke(); c.setLineDash([]); koperta21(c, ax, ay, 32, Math.sin(t * 6) * .08); c.globalAlpha = 1; }
  const cc = cieciaPaska(), ud = cc.length && !spokojnie ? Math.sin(t * 90) * 4 * (1 - Math.min(...cc.map(q => q.u))) : 0;
  const rx = wx(R.ryba) + ud; prost(c, rx - 3, y - 7, 6, h + 14, 3, R.lod ? '#6fd0ff' : BLASK.poziom ? rz.k : '#10333a'); if (BLASK.poziom) owal(c, rx, y + h / 2, 23.5, 23.5, R.lod ? '#bfeaff' : rz.k); owal(c, rx, y + h / 2, 21, 21, R.lod ? '#4fa8d8' : '#10333a');
  rysujRybe(c, R.f, rx, y + h / 2, 34, t, S.atlas[R.f.id] ? { lustro: R.cel < R.ryba } : { cien: '#fff', lustro: R.cel < R.ryba });
  for (const q of cc) rysujCiecie(rx, y + h / 2, q);
  if (R.skok) { // pierścień wyskoku nad paskiem
    const q = R.skok, u = q.t / SKOK.T, X = W / 2, Y = y - 128, r = 30, R1 = r + Math.max(0, SKOK.cel - u) * 150 - Math.max(0, u - SKOK.cel) * 90, blisko = Math.abs(u - SKOK.cel) <= SKOK.dobrze;
    c.globalAlpha = Math.min(1, u * 9, (1 - u) * 9); owal(c, X, Y, 58, 58, '#10333ad9'); c.lineWidth = 13; c.strokeStyle = '#ffc83d'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff4c8'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke();
    if (q.wynik) { c.font = '800 34px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.fillStyle = q.wynik > 1 ? '#ffd24f' : q.wynik > 0 ? '#8fffd0' : '#ff8f7a'; c.fillText(q.wynik > 1 ? '★' : q.wynik > 0 ? '✓' : '✗', X, Y + 12); }
    else { c.lineWidth = 5; c.strokeStyle = blisko ? '#ffffff' : '#7fe8ff'; c.beginPath(); c.arc(X, Y, Math.max(3, R1), 0, 7); c.stroke(); }
    if (!skokow) { c.font = '800 17px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#10333a'; c.strokeText('Kliknij, gdy pierścień dojdzie do złotego koła', X, Y - 70); c.fillStyle = '#ffffff'; c.fillText('Kliknij, gdy pierścień dojdzie do złotego koła', X, Y - 70); } c.globalAlpha = 1;
  }
  prost(c, x, y + h + 13, s, 12, 6, '#ffffff2e'); if (R.ps > .01) prost(c, x, y + h + 13, Math.max(12, s * ogr(R.ps, 0, 1)), 12, 6, R.ps < .2 ? '#ff6a4d' : '#ffc83d');
  if (BLASK.poziom && R.ps > .01) { const px = x + Math.max(12, s * ogr(R.ps, 0, 1)) - 6; BLASK.dodaj(c, () => BLASK.swiec(c, px, y + h + 19, 20 + R.ps * 16 + (spokojnie ? 0 : Math.sin(t * 9) * 3), R.ps < .2 ? '#ff6a4d' : '#ffd86f', .9)); }
  c.globalAlpha = 1; c.font = '800 14px Nunito,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(S.zlowione < 4 ? 'Trzymaj: w prawo. Puść: w lewo.' : S.zlowione < 8 ? 'Najedź polem na perłę: więcej postępu i lepsza cena.' : STYLE[R.boss ? STYLE_WLADCY[R.faza - 1] : R.styl].d, x + s / 2, y + h + 46);
  if (R.blyskP) { c.globalAlpha = R.blyskP; prost(c, x, y, s, h, 12, '#ffffff'); c.globalAlpha = 1; }
}

// ---------- interfejs ----------
let ostHud = '', ostEf = '';
function hud() {
  if (S.zlowione > 25 && S.samouczek < 4) S.samouczek = 4; document.body.classList.toggle('wholu', R.st === 'hol');
  $('hKasa').textContent = kasa(S.kasa); $('hPoz').textContent = 'Poziom ' + S.poz + (S.fala ? ', fala ' + S.fala : ''); $('hXp').style.width = S.xp / xpDo(S.poz) * 100 + '%'; $('hSiatka').textContent = S.siatka.length; $('hZlec').hidden = !(mozeFala() || S.zlecenia.some(q => q.ile >= q.cel) || (krokFab() && stanFab(krokFab()) >= krokFab().cel) || WYPRAWY.some(w => { const q = stanWyp(w); return q && q.k < w.kroki.length && ileWyp(w, q) >= w.kroki[q.k].cel; }));
  { const m = v => Math.floor(Math.ceil(v) / 60) + ':' + String(Math.ceil(v) % 60).padStart(2, '0'), h = N ? '' : wydL.slice(wydL.length > 3 ? -2 : 0).map(wyd => `<i class="wyd"><b>${WYDARZENIA[wyd.id].n}</b> <em>${wyd.lup ? 'złapane: ' + kasa(wyd.lup) : WYDARZENIA[wyd.id].b},</em> ${m(wyd.t)}</i>`).join('') + (wydL.length > 3 ? `<i class="wyd"><b>Wszystkie eventy: ${wydL.length}</b></i>` : '') + (S.danie ? `<i>${DANIA[S.danie.id].n}, ${m(S.danie.t)}</i>` : ''); if (h !== ostEf) $('efekty').innerHTML = ostEf = h; }
  { const n = punkty(); $('hTal').hidden = n < 1; $('hTal').textContent = n; }
  const cl = gra && cel(); $('cel').hidden = !cl || R.st === 'hol' || R.st === 'nurek' || !!tur || (turgGra() && !lowy); if (cl) { $('cNazwa').textContent = cl[0]; $('cOpis').textContent = cl[1]; $('cPas').style.width = cl[2] * 100 + '%'; $('cel').dataset.panel = cl[3] === 'mapa' ? 'mapa' : cl[3] ? 'wyprawy' : 'zlecenia'; $('cel').classList.toggle('gotowe', cl[2] >= 1 && !lowy); $('cel').classList.toggle('lowy', !!lowy); }
  $('turniej').hidden = !tur && !turgGra(); $('turniej').style.marginTop = turgGra() && !tur && !$('cel').hidden ? $('cel').offsetHeight + 8 + 'px' : ''; if (!tur && turgGra()) { const p = SIEC.turg, l = p.top.slice(0, 3).map((q, i) => [i + 1, ...q]); if (p.m > 3) l.push([p.m, SIEC.nick, p.pkt, true]); $('turniej').innerHTML = `<b>Turniej Graczy: ${minSek(turgZost())}</b>` + l.map(([m, n, k, ja]) => `<span class="${ja ? 'ja' : ''}"><i>${m}. ${n}</i><i>${k} pkt</i></span>`).join(''); } if (tur) { const s = Math.max(0, Math.ceil(tur.t)); $('turniej').innerHTML = `<b>${PUCHARY[tur.i].n}: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>` + tabela().map((q, i) => `<span class="${q.ja ? 'ja' : ''}"><i>${i + 1}. ${q.n}</i><i>${q.pkt} pkt</i></span>`).join(''); }
  const h = Math.floor(godz()), m = Math.floor((godz() % 1) * 6) * 10; $('hMiejsce').textContent = N ? 'Pod wodą' : S.tryb === 'lad' ? WYSPY[S.wyspa].n : STREFY[strefa(S.x)].n; $('hMiejsce').classList.toggle('dluga', tl($('hMiejsce').textContent).length > 16); $('hPogoda').textContent = h + ':' + String(m).padStart(2, '0') + ', ' + POGODY[pogoda].n.toLowerCase();
  const b = gra && !panel ? N ? { e: 'Zryw' } : bliskie() : null; $('bE').hidden = !b; if (b) $('bE').textContent = b.e + (dotyk ? '' : N ? ' (spacja)' : ' (E)');
  $('dotyk').hidden = !gra || !dotyk || !!panel || R.st !== 'spokoj';
  let p = ''; const pr = przyneta(), tap = dotyk ? 'Dotknij' : 'Spacja lub klik';
  if (R.st === 'spokoj') p = S.samouczek === 0 ? (dotyk ? 'Przytrzymaj ekran' : 'Przytrzymaj spację lub mysz') + ', aż pasek będzie pełny, i puść' : S.samouczek === 2 ? 'Sprzedaj rybę w skupie. Idź w lewo do domku z czaplą.' : S.samouczek === 3 ? 'Kup lepszą wędkę, a potem wsiądź do łodzi na końcu pomostu' : pr ? 'Przynęta: ' + pr.n + ' (' + S.przynety[S.przyneta] + ')' : 'Bez przynęty. Wybierz ją w Sprzęcie albo kup w sklepie.';
  else if (N) p = N.t < 9 ? (dotyk ? 'Trzymaj palec: wydra płynie za nim.' : 'Pływasz klawiszami WASD albo myszą.') + ' Wróć na górę przed końcem powietrza!' : ''; else if (R.st === 'laduj') p = 'Puść w żółtym polu'; else if (R.st === 'czeka') p = 'Czekaj na wykrzyknik...'; else if (R.st === 'branie') p = tap + ' teraz!';
  $('podp').hidden = !gra || !p || !!panel; $('podp').textContent = p;
}
const pasekStat = (n, v, m, ile = '') => `<span>${n}${ile}</span><u><s style="width:${ogr(v / m * 100, 3, 100)}%"></s></u>`;
// Filtry w sklepie z wędkami: [napis, co pokazać, kolejność]
let filtrW = 'wszystkie';
const FILTRY_W = {
  wszystkie: ['Wszystkie', () => true, (a, b) => a[0].cena - b[0].cena], stac: ['Stać mnie', (w, i) => !S.wedki.includes(i) && w.cena <= S.kasa, (a, b) => b[0].cena - a[0].cena],
  najlepsze: ['Najlepsze', (w, i) => !S.wedki.includes(i), (a, b) => b[0].szcz - a[0].szcz], mam: ['Mam', (w, i) => S.wedki.includes(i), (a, b) => b[0].szcz - a[0].szcz],
};
// Wędki z polem `do` znikają ze sklepu po tym czasie, a do końca stoją na początku listy
const wSprzedazy = w => !w.do || zegar() * 1000 < w.do, zostaloW = w => { const m = Math.max(1, Math.ceil((w.do - zegar() * 1000) / 60000)); return 'Limitowana! Zostało: ' + (m >= 60 ? Math.floor(m / 60) + ' godz. ' : '') + m % 60 + ' min'; };
const wedkiSklepu = () => WEDKI.map((w, i) => [w, i]).filter(([w, i]) => w.gdzie.includes(S.wyspa) && wSprzedazy(w) && FILTRY_W[filtrW][1](w, i)).sort((a, b) => !!b[0].do - !!a[0].do || FILTRY_W[filtrW][2](a, b));
// Filtry w Atlasie: [napis, co pokazać]
let filtrA = 'wszystkie';
const FILTRY_A = { wszystkie: ['Wszystkie', () => true], tu: ['To łowisko', r => r.z === strefa(S.x)], brak: ['Brakujące', r => !S.atlas[r.id]] };
// Kolejność własnych wędek w Sprzęcie; wędka w łapie jest zawsze pierwsza
let kolejW = 'szcz';
const KOLEJ_W = { szcz: ['Szczęście', w => w.szcz], cena: ['Cena', w => w.cena || 0], ulep: ['Ulepszenie', (w, i) => ulep(i)], nowe: ['Ostatnio zdobyte', (w, i) => S.wedki.indexOf(i)] };
const guzik = (a, v, tx, dis = false, kl = '') => `<button data-a="${a}" data-v="${v}" class="${kl}" ${dis ? 'disabled' : ''}>${tx}</button>`;
const nazwaW = i => WEDKI[i].n + (ulep(i) ? ' +' + ulep(i) : '');
const etykieta = r => `<span class="rz" style="background:${RZADKOSCI[r].k}">${RZADKOSCI[r].n}</span>`;
const xN = v => '×' + (Math.round(v * 100) / 100).toLocaleString('pl-PL'), prN = v => (Math.round(v * 10) / 10).toLocaleString('pl-PL') + '%', poleN = k => prN((.225 + k * .8) * 100);
// Wszystkie statystyki naraz: ile masz teraz i z czego to się bierze
function statystyki() {
  const m = moc(), p = przyneta(), w = WEDKI[S.wedka], r = RUNY[S.runy[S.wedka]] || {}, u = ulep(S.wedka), po = POGODY[pogoda], mn = SIEC.mn, sz = szczescie(S.x, false), pl = v => (v >= 0 ? '+' : '') + prN(v * 100);
  const z = (...l) => l.filter(q => q[1]).map(q => q[0] + ' ' + q[1]).join(', '), x = v => Math.abs(v - 1) > .001 && xN(v), d = v => Math.abs(v) > .0001 && pl(v);
  const l = [
    ['Szczęście', szczN(sz), 'rzadsze ryby', z(['wędka', szczN(w.szcz + u * (.05 + w.szcz * .025) + (r.szcz || 0))], ['perk', tal('fart') && '+' + tal('fart') * 12], ['poziom', S.poz > 1 && '+' + (S.poz - 1)], ['przynęta', p && szczN(p.szcz)], ['danie i wydarzenie', ef('szcz') && szczN(ef('szcz'))], ['fala', S.fala && '+' + S.fala * 30], ['pogoda', po.szcz && szczN(po.szcz)], ['event', mn.szcz && szczN(mn.szcz)])],
    ['Tempo brań', xN(m.tempo * (p ? p.tempo : .85) * po.tempo * (bon('tempo') || 1) * mn.tempo), 'krócej czekasz na branie', z(['wędka', xN(w.tempo)], ['runa', x(r.tempo || 1)], [p ? 'przynęta' : 'goły haczyk', x(p ? p.tempo : .85)], ['pogoda', x(po.tempo)], ['łowisko', x(bon('tempo') || 1)], ['danie i wydarzenie', d(ef('tempo'))], ['event', x(mn.tempo)])],
    ['Szybkość holu', xN(holX()), 'szybciej wyciągasz rybę', z(['Turbo', d(pas('turbo') / 100)], ['perk', d(tal('szybkie') * .06)], ['runa', d(r.hol || 0)], ['danie i wydarzenie', d(ef('hol'))], ['pomoc graczy obok', d(pomocnicy().length * POMOC.sila)])],
    ['Kontrola', poleN(m.kontr), 'szerokość pola w holu', z(['wędka', poleN(w.kontr)], ['ulepszenie', d(u * .0016)], ['runa', d((r.kontr || 0) * .8)], ['perk', d(tal('chwyt') * .0048)], ['danie i wydarzenie', d(ef('kontr') * .8)])],
    ['Spokój', prN((m.spok + bon('spok')) * 100), 'ryba mniej się rzuca', z(['wędka', prN(w.spok * 100)], ['ulepszenie', d(u * .01)], ['runa', d(r.spok || 0)], ['perk', d(tal('spokoj') * .025)], ['łowisko', d(bon('spok'))], ['danie i wydarzenie', d(ef('spok'))])],
    ['Udźwig', m.kg > 90000 ? 'bez limitu' : waga(m.kg), 'cięższa ryba walczy mocniej', z(['wędka', w.kg > 90000 ? 'bez limitu' : waga(w.kg)], ['ulepszenie', d(u * .15)], ['runa', x(r.kg || 1)], ['perk', d(tal('krzepa') * .15)])],
    ['Ceny ryb', xN(m.cena * mn.cena), 'więcej monet za rybę', z(['runa', d((r.cena || 1) - 1)], ['pasyw', d(pas('cena') / 100)], ['perk', d(tal('handel') * .04)], ['relikty', d(S.relikty.length * .03)], ['pogoda', d((po.cena || 1) - 1)], ['łowisko', d((bon('cena') || 1) - 1)], ['danie i wydarzenie', d(ef('cena'))], ['fala', d(falaB('cena'))], ['event', x(mn.cena)])],
    ['Doświadczenie', xN(mnozXp() * (bon('xp') || 1) * mn.xp), 'szybciej rośnie poziom', z(['pasyw', d(pas('xp') / 100)], ['perk', d(tal('nauka') * .08)], ['łowisko', x(bon('xp') || 1)], ['danie i wydarzenie', d(ef('xp'))], ['fala', d(falaB('xp'))], ['event', x(mn.xp)])],
    ['Szansa na mutację', prN(Math.min(1, .055 * (bon('mut') || 1) * m.mut * (p ? p.mut : 1) * (1 + sz * .15)) * 100), 'ryba w odmianie jest droższa', z(['podstawa', '5,5%'], ['szczęście', x(1 + sz * .15)], ['runa', x(r.mut || 1)], ['pasyw', x(pas('mut') || 1)], ['perk', d(tal('odmiana') * .08)], ['przynęta', x(p ? p.mut : 1)], ['łowisko', x(bon('mut') || 1)], ['danie i wydarzenie', d(ef('mut'))])],
    ['Szansa na olbrzyma', prN(Math.min(1, .04 + sz * .01 + (pas('olbrzym') + tal('wielkie')) / 100 + ef('olb')) * 100), 'większa i droższa ryba', z(['podstawa', '4%'], ['szczęście', d(sz * .01)], ['pasyw', d(pas('olbrzym') / 100)], ['perk', d(tal('wielkie') / 100)], ['danie i wydarzenie', d(ef('olb'))])],
  ];
  return `<h3>Twoje statystyki</h3><div class="staty">${l.map(q => `<div><span>${q[0]}</span><b>${q[1]}</b><small>${q[2]}${q[3] ? '<br>' + q[3] : ''}</small></div>`).join('')}</div>`;
}
const statWedki = w => `<div class="stat">${pasekStat('Szczęście', w.szcz, 6, ' ' + szczN(w.szcz))}${pasekStat('Tempo', w.tempo - .9, 2.1, ' ' + xN(w.tempo))}${pasekStat('Kontrola', w.kontr + .02, .18, ' ' + poleN(w.kontr))}${pasekStat('Spokój', w.spok, .65, ' ' + prN(w.spok * 100))}</div>${opisPas(w)}<small>Udźwig: ${w.kg > 90000 ? 'bez limitu' : waga(w.kg)}</small>`;
const wolne = () => S.siatka.filter(r => !r.z), suma = l => l.reduce((a, r) => a + r.v, 0);
function siatka(sprzedaz) {
  const l = S.siatka.map((r, i) => [r, i]).sort((a, b) => b[0].v - a[0].v), v = wolne();
  const g = l.slice(0, 120).map(([r, i]) => { const f = RYBA[r.f]; return `<div class="poz"><canvas width="300" height="150" data-ryba="${f.id}" data-mut="${r.m || ''}"></canvas><b>${r.o ? 'Olbrzym: ' : ''}${f.n}</b>${etykieta(f.r)}<small>${waga(r.w)}${r.m ? ', ' + MUTACJE[r.m].n.toLowerCase() + ' ×' + MUTACJE[r.m].x : ''}<br>${kasa(r.v)} monet</small><div class="dol">${sprzedaz ? guzik('sprzedaj', i, 'Sprzedaj', r.z) : ''}${guzik('zamek', i, r.z ? 'Odblokuj' : 'Zablokuj', false, 'cicho')}</div></div>`; }).join('');
  return `${S.siatka.length ? '' : '<canvas class="pusta" width="300" height="150" data-pusta="1"></canvas>'}<div class="pasek"><span>${S.siatka.length ? `${S.siatka.length} ${odm(S.siatka.length, 'ryba', 'ryby', 'ryb')}, razem ${kasa(suma(S.siatka))} monet.` : 'Siatka jest pusta. Złów coś i wróć.'}${sprzedaz ? '' : ' Ryby sprzedasz w skupie na dowolnej wyspie.'}</span>${sprzedaz ? guzik('wszystko', 0, `Sprzedaj ${v.length < S.siatka.length ? 'odblokowane' : 'wszystko'}: ${kasa(suma(v))}`, !v.length) : ''}</div><div class="siatka">${g}</div>${l.length > 120 ? '<p>Pokazuję 120 najcenniejszych.</p>' : ''}`;
}
let reset = false;
const GRUPY = [{ siatka: 'Siatka', kuchnia: 'Kuchnia' }, { sprzet: 'Wędki', talenty: 'Talenty', szafa: 'Szafa', nurkowanie: 'Nurkowanie', wiecierze: 'Więcierze' }, { zlecenia: 'Zlecenia', tropy: 'Tropy', polow: 'Wspólny połów', wyprawy: 'Wyprawy', turnieje: 'Turnieje', fala: 'Nowa Fala' }, { atlas: 'Ryby', kolekcja: 'Mutacje i osiągnięcia', listy: 'Listy', zguby: 'Gablota', zwierzaki: 'Zwierzaki', znaczki: 'Znaczki' }, { kompani: 'Kompani i władcy', akwarium: 'Akwarium' }, { opcje: 'Opcje', eventy: 'Eventy', gracze: 'Gracze', rynek: 'Rynek', ranking: 'Ranking' }];
const cenaNur = k => SPRZET_NUR[k].cena * Math.pow(4, S.nur[k]);
const rank = { l: null, kiedy: 0, trwa: false }, tytulHtml = id => { const q = TYTULY[SIEC.tytuly[id]]; return q ? `<span class="tytul" style="background:${q[1]}">${q[0]}</span>` : ''; };
const PANELE = {
  kuchnia: ['Kuchnia', () => `<p>Ugotuj danie z ryb z siatki. Działa jedno naraz, nowe zastępuje poprzednie. Kucharz bierze najtańsze pasujące ryby i nie rusza zablokowanych.</p>${S.danie ? `<p><b>Teraz działa: ${DANIA[S.danie.id].n}, ${DANIA[S.danie.id].b}. Zostało ${Math.ceil(S.danie.t / 60)} min.</b></p>` : ''}<div class="siatka">${Object.entries(DANIA).map(([k, q]) => { const w = skladniki(k); return `<div class="poz ${S.danie && S.danie.id === k ? 'mam' : ''}"><canvas width="300" height="150" data-danie="${k}"></canvas><b>${q.n}</b><small>${q.d}</small><small><b>Daje:</b> ${q.b}, ${q.czas / 60} min<br><b>Składniki:</b> ${opisSkl(k)}${w ? '<br><b>Do garnka:</b> ' + w.map(i => RYBA[S.siatka[i].f].n).join(', ') : ''}</small><div class="dol">${guzik('gotuj', k, w ? 'Ugotuj z ryb za ' + kasa(w.reduce((a, i) => a + S.siatka[i].v, 0)) : 'Brakuje ryb', !w)}</div></div>`; }).join('')}</div>`],
  fala: ['Nowa Fala', () => { const k = FALA_KOSZT(S.fala), g = S.dalej >= TAJNE - 1, n = S.fala + 1, w = FALA_WEDKI[n]; return `<canvas class="baner" width="1000" height="250" data-fala="1"></canvas><p>Gdy masz już wszystko, wskocz na Nową Falę: zaczynasz od pierwszej zatoki, ale z bonusami na zawsze.</p>${S.fala ? `<div class="wiersz"><b>Twoja fala: ${S.fala}</b><span>Ceny i doświadczenie +${S.fala * 25}%, szczęście +${S.fala * 30}</span></div>` : ''}<div class="wiersz">${w ? `<div class="para"><canvas width="300" height="150" data-wedka="${w}"></canvas></div>` : ''}<b>Fala ${n} da ci</b><span>Kolejne +25% do cen i doświadczenia oraz +30 szczęścia.${w ? ' Do tego wędka ' + WEDKI[w].n + ', której nie ma w sklepach.' : ''}</span></div><div class="wiersz"><b>Zostaje</b><span>Mityczne i sekretne ryby, władcy i bestie (zablokowane w siatce lub z akwarium, ich cena spada do 5000), poziom, talenty, atlas, mutacje, kompani, stroje, relikty, sprzęt do nurkowania, tajne miejsca, łodzie limitowane oraz wędki z fabuły i wypraw razem z ulepszeniami.</span></div><div class="wiersz"><b>Znika</b><span>Monety, pozostałe ryby, przynęty, zlecenia oraz wędki i łodzie ze sklepów.</span></div><div class="wiersz"><b>Warunki</b><span>${g ? 'Gotowe' : 'Do zrobienia'}: dopłyń do łowiska ${STREFY[TAJNE - 1].n}.<br>${S.kasa >= k ? 'Gotowe' : 'Do zrobienia'}: miej ${kasa(k)} monet (masz ${kasa(S.kasa)}).</span></div><div>${guzik('fala', 0, tur ? 'Najpierw dokończ turniej' : reset ? 'Na pewno? Kliknij, by zacząć falę ' + n : 'Wskakuję na falę ' + n, !mozeFala() || !!tur)}</div>`; }],
  wynikF: ['Nowa Fala', () => `<h3>Fala ${wynik.fala} niesie cię do domu!</h3><p>Od teraz ryby są warte ${wynik.fala * 25}% więcej, dostajesz ${wynik.fala * 25}% więcej doświadczenia i +${wynik.fala * 30} szczęścia.</p>${wynik.w ? `<div class="wiersz"><canvas width="300" height="150" data-wedka="${wynik.w}"></canvas><b>Nowa wędka: ${WEDKI[wynik.w].n}</b>${opisPas(WEDKI[wynik.w])}<span>${WEDKI[wynik.w].d}</span></div>` : ''}<p>Czapla udaje, że cię nie poznaje. Do roboty!</p>`],
  wiecierze: ['Więcierze', oknoWiec],
  polow: ['Wspólny połów', oknoPolowu],
  nurkowanie: ['Nurkowanie', () => `<p>Zatrzymaj łódź na otwartej wodzie i naciśnij E. Zbieraj monety, perły i skrzynie, omijaj meduzy, rekiny i węgorze pod prądem, a potem wróć na górę. Magnes ściąga monety, a tarcza chroni przed jednym trafieniem. Bez powietrza tracisz połowę łupu.</p><div class="siatka">${Object.entries(SPRZET_NUR).map(([k, q]) => { const m = S.nur[k]; return `<div class="poz ${m ? 'mam' : ''}"><canvas width="300" height="150" data-sprzet="${k}"></canvas><b>${q.n}</b><div class="kropki" aria-label="${m} z ${NUR_MAX}">${'<i class="on"></i>'.repeat(m) + '<i></i>'.repeat(NUR_MAX - m)}</div><small>Teraz: ${q.d(m)}${m < NUR_MAX ? '<br>Dalej: ' + q.d(m + 1) : ''}</small><div class="dol">${m < NUR_MAX ? guzik('kupnur', k, kasa(cenaNur(k)) + ' monet', S.kasa < cenaNur(k)) : '<small>Komplet</small>'}</div></div>`; }).join('')}</div><p>Udane nurkowania: ${S.nur.ile}. Najlepszy łup: ${kasa(S.nur.rekord)} monet.</p><h3>Relikty: ${S.relikty.length} z ${RELIKTY.length}</h3><p>Leżą w skrzyniach, po jednym na każdym łowisku. Każdy podnosi ceny ryb o 3%.</p><div class="siatka">${RELIKTY.map((q, i) => { const m = S.relikty.includes(i); return `<div class="poz ${m ? 'mam' : ''}"><canvas width="300" height="150" data-relikt="${i}" data-cien="${m ? '' : 1}"></canvas><b>${m ? q[0] : 'Nieznany relikt'}</b><small>${m ? q[1] : i >= TAJNE && !otwarte(i) ? 'Tajne miejsce' : 'Łowisko: ' + STREFY[i].n}</small></div>`; }).join('')}</div>`],
  turnieje: ['Turnieje', () => `${oknoTurg()}<p>Trzy minuty, trzech rywali. Im rzadsza ryba, tym więcej punktów. Mutacje, olbrzymy, perły i czyste hole też się liczą.</p>${tur ? '<p><b>Turniej trwa. Zamknij okno i łów!</b></p>' : ''}<div class="siatka">${PUCHARY.map((p, i) => `<div class="poz ${S.med[i] ? 'mam' : ''}"><canvas width="300" height="150" data-puchar="${i}"></canvas><b>${p.n}</b><small>${p.d}<br>Nagroda: ${kasa(stawka(p, 'nag'))} monet<br>Drugie miejsce 40%, trzecie 15%<br>Wygrane: ${S.med[i]}</small><div class="dol">${S.poz < p.poz ? `<small>Od poziomu ${p.poz}</small>` : guzik('turniej', i, 'Wpisowe: ' + kasa(stawka(p, 'wpis')), !!tur || S.kasa < stawka(p, 'wpis'))}</div></div>`).join('')}</div><p>Nagrody i wpisowe rosną z najdalszym odkrytym łowiskiem.</p>`],
  wynik: ['Koniec nurkowania', () => `<h3>${wynik.ok ? 'Wydra wraca z łupem!' : 'Skończyło się powietrze. Połowa łupu została na dnie.'}</h3><div class="siatka"><div class="poz mam"><canvas width="300" height="150" data-lup="moneta" data-ile="${wynik.monety}"></canvas><b>Monety</b><small>${wynik.monety}</small></div><div class="poz mam"><canvas width="300" height="150" data-lup="perla" data-ile="${wynik.perly}"></canvas><b>Perły</b><small>${wynik.perly}</small></div><div class="poz mam"><canvas width="300" height="150" data-lup="skrzynia" data-ile="${wynik.skrzynie}"></canvas><b>Skrzynie</b><small>${wynik.skrzynie} z 3</small></div></div>${wynik.relikt === null ? '' : `<div class="siatka"><div class="poz mam"><canvas width="300" height="150" data-relikt="${wynik.relikt}" data-cien=""></canvas><b>${RELIKTY[wynik.relikt][0]}</b><small>${RELIKTY[wynik.relikt][1]}<br>Ceny ryb: +3% na stałe</small></div></div>`}<h3>Zarobek: ${kasa(wynik.razem)} monet${wynik.rekord ? '. Nowy rekord!' : ''}</h3><p>Następne nurkowanie za minutę. Lepszą butlę, płetwy i lampę kupisz w Sprzęcie, w karcie Nurkowanie.</p>`],
  wynikT: ['Koniec turnieju', () => `<h3>${wynik.n}: ${['wygrywasz!', 'drugie miejsce', 'trzecie miejsce', 'czwarte miejsce'][wynik.m]}</h3>${wynik.l.map((q, i) => `<div class="wiersz rank m${i + 1}${q.n === 'Ty' ? ' ja' : ''}"><i class="medal">${i + 1}</i><b>${q.n}</b><span>${q.pkt} pkt</span></div>`).join('')}<p>Złowione ryby: ${wynik.ryby}. ${wynik.nag ? 'Nagroda: ' + kasa(wynik.nag) + ' monet.' : 'Tym razem bez nagrody.'}</p>`],
  talenty: ['Talenty', () => { const n = punkty(); return `<div class="pasek"><span><b>${n}</b> ${odm(n, 'wolny punkt', 'wolne punkty', 'wolnych punktów')}. Kolejny dostaniesz na poziomie ${S.poz + 1}.</span>${guzik('talreset', 0, 'Rozdaj od nowa', !Object.keys(S.tal).length, 'cicho')}</div><p>${talMax() < 15 ? `Limit to ${talMax()} punktów na perk. Podniesiesz go do ${talMax() < 10 ? 10 : 15} wyprawą „${WYPRAWY.find(w => w.id === (talMax() < 10 ? 'perk10' : 'perk15')).n}”.` : 'Masz najwyższy limit: 15 punktów na perk.'}</p>` + ['Łowca', 'Siłacz', 'Kupiec'].map(g => `<h3>${g}</h3><div class="siatka">${Object.entries(TALENTY).filter(e => e[1].g === g).map(([k, q]) => { const m = tal(k); return `<div class="poz ${m ? 'mam' : ''}"><canvas width="300" height="150" data-talent="${k}"></canvas><b>${q.n}</b><div class="kropki" aria-label="${m} z ${talMax()}">${'<i class="on"></i>'.repeat(m) + '<i></i>'.repeat(talMax() - m)}</div><small>${m ? 'Teraz: ' + q.d(m) : 'Jeszcze nieodblokowany'}${m < talMax() ? '<br>Dalej: ' + q.d(m + 1) : ''}</small><div class="dol">${m < talMax() ? guzik('talent', k, 'Dodaj punkt', n < 1) : '<small>Komplet</small>'}</div></div>`; }).join('')}</div>`).join(''); }],
  szafa: ['Szafa', () => `<p>Stroje niczego nie ulepszają. Za to wyglądasz.</p><div class="siatka">${Object.entries(STROJE).map(([k, q]) => { const m = S.stroje.includes(k); return `<div class="poz ${m ? 'mam' : ''}"><canvas width="300" height="150" data-stroj="${k}"></canvas><b>${q.n}</b><small>${q.d}</small><div class="dol">${m ? guzik('stroj', k, S.stroj === k ? 'Na tobie' : 'Załóż', S.stroj === k, 'cicho') : guzik('kupstroj', k, kasa(q.cena) + ' monet', S.kasa < q.cena)}</div></div>`; }).join('')}</div>`],
  siatka: ['Siatka', () => siatka(false)], skup: ['Skup ryb', () => siatka(true)],
  sklep: ['Wędki i przynęty', () => `<h3>Wędki. Masz ${S.wedki.length} ze ${WEDKI.filter((w, i) => !w.admin && !WYCOFANE[i]).length}</h3><div class="chipy">${Object.entries(FILTRY_W).map(([k, q]) => guzik('filtrw', k, q[0], filtrW === k, 'cicho')).join('')}</div>${wedkiSklepu().length ? '' : '<p>Nic tu nie ma. Wybierz inny filtr.</p>'}<div class="siatka">${wedkiSklepu().map(([w, i]) => `<div class="poz ${S.wedki.includes(i) ? 'mam' : ''}"><canvas width="300" height="150" data-wedka="${i}"></canvas><b>${w.n}</b>${w.do ? `<small><b>${zostaloW(w)}</b></small>` : ''}<small>${w.d}</small>${statWedki(w)}<div class="dol">${S.wedki.includes(i) ? guzik('wedka', i, S.wedka === i ? 'W łapie' : 'Weź', S.wedka === i, 'cicho') : guzik('kupwedke', i, kasa(w.cena) + ' monet', S.kasa < w.cena)}</div></div>`).join('')}</div><h3>Przynęty</h3><div class="siatka">${Object.entries(PRZYNETY).filter(e => e[1].gdzie <= S.wyspa).map(([k, p]) => `<div class="poz"><canvas width="300" height="150" data-przyneta="${k}"></canvas><b>${p.n}</b><small>${p.d}<br>Masz: ${S.przynety[k] || 0}</small><div class="dol">${guzik('kup1', k, '1 za ' + kasa(p.cena), S.kasa < p.cena)}${guzik('kup10', k, '10 za ' + kasa(p.cena * 10), S.kasa < p.cena * 10)}</div></div>`).join('')}</div>`],
  lodzie: ['Szkutnia', () => `<p>Łodzi limitowanych nie ma już w sprzedaży. Kupisz je tylko od innych graczy.</p><div class="siatka">${LODZIE.map((l, i) => l.lim && !S.lodzie.includes(i) ? '' : `<div class="poz ${S.lodzie.includes(i) ? 'mam' : ''}"><canvas width="300" height="150" data-lodz="${i}"></canvas><b>${l.n}</b>${l.lim ? '<span class="rz" style="background:#ffc83d">Limitowana</span>' : ''}<small>${l.d}</small><div class="stat">${pasekStat('Prędkość', l.v, 1700)}</div><div class="dol">${S.lodzie.includes(i) ? guzik('lodz', i, S.lodz === i ? 'Przy pomoście' : 'Wybierz', S.lodz === i, 'cicho') : guzik('kuplodz', i, kasa(l.cena) + ' monet', S.kasa < l.cena)}</div></div>`).join('')}</div>`],
  oltarz: ['Kamień run', () => { const r = RUNY[S.runy[S.wedka]]; return `<div class="wiersz zruna"><div class="para"><canvas width="300" height="150" data-wedka="${S.wedka}"></canvas>${r ? `<canvas width="300" height="150" data-runa="${S.runy[S.wedka]}"></canvas>` : ''}</div><b>${WEDKI[S.wedka].n}</b><span>${r ? 'Teraz: ' + r.n + ' (' + r.d + ')' : 'Ta wędka nie ma jeszcze runy.'}</span>${guzik('runa', 0, `Wylosuj runę za ${kasa(RUNA_CENA)}`, S.kasa < RUNA_CENA)}<small>Nowa runa zastępuje starą.</small></div><h3>Możliwe runy</h3><div class="siatka">${Object.entries(RUNY).map(([id, q]) => `<div class="poz ${S.runy[S.wedka] === id ? 'mam' : ''}"><canvas width="300" height="150" data-runa="${id}"></canvas><b>${q.n}</b><small>${q.d}<br>Szansa: ${Math.round(q.waga / Object.values(RUNY).reduce((a, z) => a + z.waga, 0) * 100)}%</small></div>`).join('')}</div>`; }],
  sprzet: ['Sprzęt', () => `${statystyki()}<h3>Przynęta</h3><div class="siatka"><div class="poz ${S.przyneta ? '' : 'mam'}"><canvas width="300" height="150" data-przyneta="brak"></canvas><b>Goły haczyk</b><small>Wolniejsze brania</small><div class="dol">${guzik('przyneta', '', S.przyneta ? 'Wybierz' : 'Na haczyku', !S.przyneta, 'cicho')}</div></div>${Object.keys(PRZYNETY).filter(k => S.przynety[k]).map(k => `<div class="poz ${S.przyneta === k ? 'mam' : ''}"><canvas width="300" height="150" data-przyneta="${k}"></canvas><b>${PRZYNETY[k].n} (${S.przynety[k]})</b><small>${PRZYNETY[k].d}</small><div class="dol">${guzik('przyneta', k, S.przyneta === k ? 'Na haczyku' : 'Wybierz', S.przyneta === k, 'cicho')}</div></div>`).join('')}</div><h3>Wędki</h3>${S.wedki.length > 4 ? `<div class="chipy">${Object.entries(KOLEJ_W).map(([k, q]) => guzik('kolejw', k, q[0], kolejW === k, 'cicho')).join('')}</div>` : ''}<div class="siatka">${[...S.wedki].sort((a, b) => (b === S.wedka) - (a === S.wedka) || KOLEJ_W[kolejW][1](WEDKI[b], b) - KOLEJ_W[kolejW][1](WEDKI[a], a)).map(i => { const w = WEDKI[i], r = RUNY[S.runy[i]]; return `<div class="poz ${S.wedka === i ? 'mam' : ''}"><canvas width="300" height="150" data-wedka="${i}"></canvas><b>${nazwaW(i)}</b>${statWedki(w)}<small>${r ? r.n + ': ' + r.d : 'Bez runy'}</small><div class="dol">${guzik('wedka', i, S.wedka === i ? 'W łapie' : 'Weź', S.wedka === i, 'cicho')}${ulep(i) < 10 ? guzik('ulepsz', i, 'Ulepsz: ' + kasa(cenaUlep(i)), S.kasa < cenaUlep(i)) : '<small>Ulepszona do końca</small>'}</div></div>`; }).join('')}</div>`],
  kompani: ['Kompani i władcy', () => `<p>Kompan chodzi za tobą i dodaje swój pasyw do pasywów wędki.</p><div class="siatka">${Object.entries(KOMPANI).map(([k, q]) => { const m = S.kompani.includes(k); return `<div class="poz ${m ? 'mam' : ''}"><canvas width="300" height="150" data-komp="${k}"></canvas><b>${q.n}</b><small>${q.d}</small>${opisPas({ pas: [q.p] })}<div class="dol">${m ? guzik('kompan', k, S.kompan === k ? 'Odeślij' : 'Zabierz', false, 'cicho') : q.cena ? guzik('kupkompana', k, kasa(q.cena) + ' monet', S.kasa < q.cena) : ''}</div></div>`; }).join('')}</div><h3>Władcy łowisk: ${Object.keys(S.wladcy).length} z ${WLADCY.length}</h3><p>Gdy pod wodą pojawi się wielki cień, zarzuć wędkę obok niego. Zwykle weźmie tam zwykła ryba, a w 1 na 10 rzutów on. Walka ma trzy fazy. Gdy ktoś go złowi, znika, ale kto już go holuje, może dokończyć walkę.</p><div class="siatka">${WLADCY.map(w => { const n = S.wladcy[w.z]; return `<div class="poz ${n ? 'mam' : ''}"><canvas width="300" height="150" data-wl="${w.z}" ${n ? '' : 'data-cien="1"'}></canvas><b>${n ? w.n : 'Nieznany władca'}</b><small>${w.z >= TAJNE && !otwarte(w.z) ? 'Tajne miejsce' : STREFY[w.z].n}${n ? '<br>Pokonany: ' + n : ''}</small></div>`; }).join('')}</div><h3>Wielkie Łowy: ${Object.keys(S.bestie).length} z ${BESTIE.length}</h3><p>Co kilkanaście minut bestia pojawia się na innym łowisku. Obok niej biorą zwykłe ryby, a ona w 1 na 10 rzutów. Szczęście trochę zwiększa tę szansę. Walczy dużo mocniej niż władca, więc weź dobrą wędkę. Masz ${mmss(LOWY_T)}, żeby tam dopłynąć i ją pokonać. Gdy ktoś ją złowi, znika, ale kto już ją holuje, może dokończyć walkę. Każda jest warta ${kasa(BESTIA_CENA)} monet, a za pierwszą wygraną dostajesz jej wędkę.</p><div class="siatka">${BESTIE.map(b => { const n = S.bestie[b.id]; return `<div class="poz ${n ? 'mam' : ''}"><canvas width="300" height="150" data-wl="${b.id}" ${n ? '' : 'data-cien="1"'}></canvas><b>${b.n}</b><small>${n ? b.d + '<br>Pokonany: ' + n : 'Pojawia się, gdy odkryjesz łowisko ' + STREFY[b.od].n}<br>Nagroda: ${WEDKI[b.wedka].n}</small></div>`; }).join('')}</div>`],
  akwarium: ['Akwarium', () => { const z = zysk(), nm = akwGodz(), c2 = 500 * Math.pow(4, S.akwM - 4), l = S.siatka.map((q, i) => [q, i]).sort((a, b) => b[0].v - a[0].v).slice(0, 24); return `<canvas id="akwCv" width="1100" height="380"></canvas><p>Kliknij w wodę, żeby nakarmić ryby.</p><div class="pasek"><span>Goście płacą ${kasa(nm)} monet na godzinę, także gdy nie grasz. Kasa mieści 8 godzin.</span><div>${guzik('zbierz', 0, 'Zbierz ' + kasa(z), z < 1)}${S.akwM < 12 ? guzik('miejsce', 0, 'Nowe miejsce: ' + kasa(c2), S.kasa < c2, 'cicho') : ''}</div></div><h3>W środku: ${S.akw.length} z ${S.akwM}</h3><div class="siatka">${S.akw.map((q, i) => `<div class="poz mam"><canvas width="300" height="150" data-ryba="${q.f}" data-mut="${q.m || ''}"></canvas><b>${RYBA[q.f].n}</b>${etykieta(RYBA[q.f].r)}<small>${kasa(akwWart(q) * .3)} monet na godzinę</small><div class="dol">${guzik('wyjmij', i, 'Wyjmij', false, 'cicho')}</div></div>`).join('') || '<p>Pusto. Wpuść coś z siatki.</p>'}</div><h3>Z siatki</h3><div class="siatka">${l.map(([q, i]) => `<div class="poz"><canvas width="300" height="150" data-ryba="${q.f}" data-mut="${q.m || ''}"></canvas><b>${RYBA[q.f].n}</b><small>${kasa(q.v)} monet</small><div class="dol">${guzik('wpusc', i, 'Wpuść', S.akw.length >= S.akwM)}</div></div>`).join('') || '<p>Siatka jest pusta.</p>'}</div>`; }],
  atlas: ['Atlas ryb', () => `<p>Odkryte gatunki: ${Object.keys(S.atlas).length} z ${RYBY.length}. Za komplet dostaniesz wędkę ${WEDKI[8].n}.</p><div class="chipy">${Object.entries(FILTRY_A).map(([k, q]) => guzik('filtra', k, q[0], filtrA === k, 'cicho')).join('')}</div>${RYBY.some(FILTRY_A[filtrA][1]) ? '' : '<p>Nic tu nie ma. Wybierz inny filtr.</p>'}` + STREFY.map((s, z) => { const l = RYBY.filter(r => r.z === z), lp = l.filter(FILTRY_A[filtrA][1]); if (!lp.length) return ''; return `<h3>${s.n}: ${l.filter(r => S.atlas[r.id]).length} z ${l.length}</h3><div class="siatka">${lp.map(r => { const a = S.atlas[r.id]; return `<div class="poz"><canvas width="300" height="150" data-ryba="${r.id}" ${a ? '' : 'data-cien="1"'}></canvas><b>${a ? r.n : 'Nieznana'}</b>${etykieta(r.r)}<small>${r.w ? 'Bierze ' + WARUNKI[r.w] : 'Bierze zawsze'}${a ? `<br>Styl: ${STYLE[stylRyby(r)].n}<br>Złowione: ${a.n}, rekord ${waga(a.w)}` : ''}</small></div>`; }).join('')}</div>`; }).join('')],
  zlecenia: ['Zlecenia', () => (() => { const q = krokFab(); if (!q) return '<div class="wiersz"><b>Fabuła ukończona. Kapitan ci salutuje.</b></div>'; const n = stanFab(q); return `<h3>Fabuła, rozdział ${S.fab.i + 1} z ${FABULA.length}</h3><div class="wiersz fab zobr"><canvas width="300" height="150" data-postac="${q.kto}"></canvas><b>${q.n}</b><span>${q.kto}: „${q.tx}”</span><span>${opisFab(q)}: ${n} z ${q.cel}</span><div class="post"><s style="width:${n / q.cel * 100}%"></s></div><div class="pasek"><span>Nagroda: ${kasa(q.nag)} monet${q.w ? ' i wędka ' + WEDKI[q.w].n : ''}</span>${n >= q.cel ? guzik('rozdzial', 0, 'Odbierz') : ''}</div></div>`; })() + '<h3>Zlecenia</h3>' + S.zlecenia.map((q, i) => `<div class="wiersz zobr"><canvas width="300" height="150" ${obrZlec(q)}></canvas><b>${opisZlec(q)}</b><div class="post"><s style="width:${q.ile / q.cel * 100}%"></s></div><div class="pasek"><span>${q.t === 'kg' ? waga(q.ile) + ' z ' + waga(q.cel) : q.ile + ' z ' + q.cel}. Nagroda: ${kasa(q.nag)} monet</span>${q.ile >= q.cel ? guzik('odbierz', i, 'Odbierz') : guzik('wymien', i, 'Wymień', false, 'cicho')}</div></div>`).join('')],
  tropy: ['Tropy', oknoTropow],
  wyprawy: ['Wyprawy', () => WYPRAWY.map((w, i) => [w, i, kolejWyp(w)]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(([w, i]) => { const q = stanWyp(w), wd = WEDKI[w.w], pr = wd ? `<canvas class="mala" width="300" height="150" data-wedka="${w.w}"></canvas>` : `<canvas class="mala" width="300" height="150" data-postac="${w.kto}"></canvas>`;
    if (!q) return `<div class="wiersz zwedka zamk"><b>${w.n}</b>${pr}<small>${w.po2 && !ukonczona(w.po2) ? 'Najpierw ukończ wyprawę „' + WYPRAWY.find(q => q.id === w.po2).n + '”' : 'Najpierw dopłyń na łowisko ' + STREFY[w.po].n}.</small></div>`;
    if (q.k >= w.kroki.length) return `<div class="wiersz fab zwedka"><b>${w.n}: ukończona</b>${pr}<span>${wd ? 'Masz wędkę ' + wd.n + '.' : 'Limit perków: ' + w.perk + '.'}</span></div>`;
    const k = w.kroki[q.k], n = ileWyp(w, q); return `<div class="wiersz zwedka"><b>${w.n}, krok ${q.k + 1} z ${w.kroki.length}</b><span>${w.kto}: „${k.tx}”</span><span>${opisKroku(k)}: ${kasa(n)} z ${kasa(k.cel)}</span><div class="post"><s style="width:${n / k.cel * 100}%"></s></div>${pr}<div class="pasek"><div class="nagr">${wd ? `<b>${wd.n}</b>${opisPas(wd)}` : `<b>Nagroda: perki do ${w.perk} punktów</b><small>Do tego ${w.pkt} punktów talentu od razu.</small>`}</div>${n >= k.cel ? guzik('krok', i, k.t === 'daj' ? 'Zapłać' : 'Dalej') : ''}</div></div>`; }).join('')],
  znaczki: ['Album Znaczków', () => `<p>Za każdą doręczoną paczkę dostajesz znaczek wyspy, a za ekspres także złoty. Masz ${S.znaczki.length} z ${ZNACZKI.length}.</p><div class="listy">${ZNACZKI.map(([n, tx], i) => S.znaczki.includes(i) ? `<div class="list"><canvas width="300" height="150" data-znaczek="${i}"></canvas><b>${n}</b><p>${tx}</p></div>` : `<div class="list brak"><b>${i % 2 ? 'Puste miejsce na złoty znaczek' : 'Puste miejsce na znaczek'}</b><p>${n}</p></div>`).join('')}</div>`],
  zwierzaki: ['Album Zwierzaków', () => `<p>Podejdź spokojnie do zwierzaka na wyspie i naciśnij E, żeby go pogłaskać. Masz ${S.glask.length} z ${Object.keys(ALBUM_ZW).length}.</p><div class="listy">${Object.entries(ALBUM_ZW).map(([k, [n, tx]]) => S.glask.includes(k) ? `<div class="list"><canvas width="300" height="150" data-zw="${k}"></canvas><b>${n}</b><p>${tx}</p></div>` : '<div class="list brak"><b>Jeszcze niepogłaskany</b><p>Rozejrzyj się po wyspach.</p></div>').join('')}</div>`],
  zguby: ['Gablota Zgub', () => `<p>Na Strychu Świata razem z rybą czasem wypływa coś, co ktoś kiedyś zgubił. Masz ${S.zguby.length} z ${ZGUBY.length}.</p><div class="listy">${ZGUBY.map(([n, tx], i) => S.zguby.includes(i) ? `<div class="list"><b>${n}</b><p>${tx}</p></div>` : '<div class="list brak"><b>Jeszcze zgubione</b><p>Szukaj na Strychu Świata.</p></div>').join('')}</div>`],
  listy: ['Listy z butelek', () => `<p>Co trzecia butelka na wodzie ma w środku list. Razem opowiadają jedną historię. Masz ${S.listy.length} z ${LISTY.length}.</p><div class="listy">${LISTY.map(([n, tx], i) => S.listy.includes(i) ? `<div class="list"><b>${n}</b><p>${tx}</p></div>` : `<div class="list brak"><b>List ${i + 1}</b><p>Jeszcze pływa.</p></div>`).join('')}</div>`],
  kolekcja: ['Kolekcja', () => `<h3>Osiągnięcia</h3>${OSIAGNIECIA.map(([k, n, p, f]) => { const i = S.osi[k] || 0, cel = p[Math.min(i, p.length - 1)], v = f(S); return `<div class="wiersz zobr osi"><canvas width="300" height="150" data-osi="${k}" data-st="${i}" data-ile="${p.length}"></canvas><b>${n}: ${i >= p.length ? 'komplet' : v + ' z ' + cel}</b><div class="post"><s style="width:${ogr(v / cel * 100, 0, 100)}%"></s></div></div>`; }).join('')}<h3>Mutacje: ${Object.keys(S.muty).length} z ${Object.keys(MUTACJE).length}</h3><p>Komplet zwykłych mutacji daje wędkę ${WEDKI[98].n}, a 60 wędek daje ${WEDKI[99].n}.</p><div class="siatka">${Object.entries(MUTACJE).sort((a, b) => a[1].x - b[1].x).map(([k, m]) => `<div class="poz ${S.muty[k] ? 'mam' : ''}"><canvas width="300" height="150" data-ryba="karp" data-mut="${k}" ${S.muty[k] ? '' : 'data-cien="1"'}></canvas><b>${S.muty[k] ? m.n : 'Nieznana'} ×${m.x}</b><small>${m.tylko ? m.tylko : m.w ? 'Tylko ' + WARUNKI[m.w].replace('tylko ', '') : 'Zawsze możliwa'}${S.muty[k] ? '<br>Złowione: ' + S.muty[k] : ''}</small></div>`).join('')}</div>`],
  mapa: ['Mapa', () => `<div class="pano"><canvas width="1100" height="120" data-pano="1"></canvas></div>${STREFY.map((s, i) => { const w = WYSPY[i], tu = strefa(S.x) === i; if (i >= TAJNE && !otwarte(i)) return `<div class="wiersz"><b>Tajne miejsce</b><small>Odkryjesz je w wyprawie „${WYPRAWY.find(q => q.kroki.some(k => k.otw === i)).n}”.</small></div>`; return `<div class="wiersz lowisko${tu ? ' tu' : ''}"><canvas width="600" height="200" data-mapa="${i}"></canvas><b>${s.n}${tu ? ' (tu jesteś)' : ''}</b>${(SIEC.wladcy || []).some(e => e.dane.z === i) ? '<span class="alarm">Pod wodą krąży władca łowiska!</span>' : ''}${(SIEC.nick ? (SIEC.bestie || []).map(e => ({ z: e.dane.z, b: RYBA[e.dane.id], t: e.zostalo })) : lowy ? [lowy] : []).filter(q => q.z === i && q.b).map(q => `<span class="alarm">Wielkie Łowy: ${q.b.n} jest tutaj jeszcze ${mmss(q.t)}!</span>`).join('')}${(q => q && q.w > 0 && strefa(q.x) === i ? `<span class="spokojnie">Pływa tu Wędrowna Żółwica, jeszcze ${mmss(ZOLW_T - q.T % ZOLW_T)}.</span>` : '')(zolwica())}${S.poczta.p && S.poczta.p.c === i ? '<span class="spokojnie">Tu czekają na twoją paczkę.</span>' : ''}<span>${w.n + ': ' + w.st.map(q => STACJE[q[0]].n.toLowerCase()).join(', ')}. Gatunki: ${RYBY.filter(r => r.z === i && S.atlas[r.id]).length} z ${RYBY.filter(r => r.z === i).length}.</span>${s.opis ? '<span>' + s.opis + '</span>' : ''}${(i < TAJNE ? i <= S.dalej : otwarte(i)) ? guzik('podroz', i, S.tryb === 'lad' && S.wyspa === i ? 'Jesteś tutaj' : 'Płyń tam od razu', S.tryb === 'lad' && S.wyspa === i, 'cicho') : '<small>Dopłyń tu raz łodzią, żeby odblokować szybką podróż.</small>'}</div>`; }).join('')}<p>Płyń łodzią w prawo, żeby dotrzeć na dalsze łowiska. Im dalej, tym cenniejsze i cięższe ryby.</p>`],
  eventy: ['Eventy', () => {
    const l = wydL.map(q => [WYDARZENIA[q.id].n, WYDARZENIA[q.id].b, q.t, q.id]), r = SIEC.nick ? SIEC.lista || [] : [], nz = z => STREFY[z]?.n || '', p = v => (Math.round(v * 100) / 100).toLocaleString('pl-PL');
    for (const { typ, dane: d, zostalo: t } of r) if (typ === 'mnoznik') { const co = [+d.cena > 1 && 'Ceny ryb ×' + p(+d.cena), +d.xp > 1 && 'Doświadczenie ×' + p(+d.xp), +d.szcz > 0 && 'Szczęście +' + kasa(Math.round(+d.szcz * 100)), +d.tempo > 1 && 'Tempo brań ×' + p(+d.tempo)].filter(Boolean); if (co.length) l.push([co[0], co.slice(1).join(', '), t, 'mnoznik']); }
      else if (typ === 'mutacja' && ma(MUTACJE, d.m)) l.push(['Szansa na mutację: ' + MUTACJE[d.m].n, p(+d.szansa || 0) + '%', t, 'mutacja']); else if (typ === 'lowy' && RYBA[d.id] && !S.prez.includes(-(r.find(e => e.dane === d)?.id))) l.push(['Wielkie Łowy: ' + RYBA[d.id].n, 'Płyń na łowisko ' + nz(d.z) + '.', t, 'lowy']); else if (typ === 'wladca' && WLADCY[d.z] && (d.z < TAJNE ? d.z <= S.dalej : otwarte(d.z))) l.push(['Władca: ' + WLADCY[d.z].n, nz(d.z), t, 'wladca']);
    if (!SIEC.nick && lowy) l.push(['Wielkie Łowy: ' + lowy.b.n, 'Płyń na łowisko ' + nz(lowy.z) + '.', lowy.t, 'lowy']);
    return oknoPrognozy() + '<h3>Trwające eventy</h3><p>Bonusy wszystkich eventów się sumują.</p>' + (l.map(([n, b, t, id]) => `<div class="wiersz zobr"><canvas width="300" height="150" data-event="${id}"></canvas><b>${n}</b>${b ? `<span>${b}</span>` : ''}<small>${mmss(t)}</small></div>`).join('') || '<div class="wiersz"><span>Teraz nic nie trwa. Zajrzyj za chwilę.</span></div>');
  }],
  ranking: ['Ranking', () => {
    if (!SIEC.nick) return '<div class="wiersz"><span>Zaloguj się na ekranie startowym, żeby zobaczyć ranking.</span></div>';
    if (!rank.l) { if (!rank.trwa) { rank.trwa = true; SIEC.pobierzRanking().then(o => { rank.l = o.l; rank.kiedy = Date.now(); }, () => { rank.l = {}; rank.kiedy = 0; }).finally(() => { rank.trwa = false; if (panel === 'ranking') maluj(); }); } return '<p>Wczytuję ranking...</p>'; }
    if (Date.now() - rank.kiedy > 60000 && !rank.trwa) { const l = rank.l; rank.l = null; PANELE.ranking[1](); rank.l = l; rank.kiedy = Date.now(); }
    return Object.entries({ poz: 'Najwyższy poziom', kasa: 'Najbogatsi', atlas: 'Najwięcej gatunków', bestie: 'Pogromcy bestii', zlow: 'Najwięcej ryb' }).map(([k, n]) => `<h3>${n}</h3>` + ((rank.l[k] || []).map((q, i) => `<div class="wiersz rank${i < 3 ? ' m' + (i + 1) : ''}${q.id === SIEC.ja ? ' ja' : ''}"><span class="medal">${i + 1}</span><b>${tytulHtml(q.id)}${q.nick}${q.id === SIEC.ja ? ' (ty)' : ''}</b><span>${kasa(q.n)}</span></div>`).join('') || '<div class="wiersz"><span>Jeszcze pusto.</span></div>')).join('');
  }],
  gracze: ['Gracze online', () => `<h3>Gesty</h3><div class="chipy">${GESTY_G.map((k, i) => guzik('gest', k, GESTY[k].n + ' (' + (i + 1) + ')', false, 'cicho')).join('')}</div>` + (SIEC.nick ? `<p>Razem z tobą: ${SIEC.inni.size + 1}</p>` + ([...SIEC.inni.values()].map(q => `<div class="wiersz zobr"><canvas width="300" height="150" data-gracz="${q.id}"></canvas><b>${tytulHtml(q.id)}${q.nick}</b><span>Poziom ${q.poz}, ${STREFY[strefa(q.x)].n}</span><div class="pasek">${guzik('handluj', q.id, 'Handluj', !!SIEC.handel)}</div></div>`).join('') || '<div class="wiersz"><span>Nikogo innego teraz nie ma. Zaproś znajomych!</span></div>') : '<div class="wiersz"><span>Zaloguj się na ekranie startowym, żeby grać z innymi.</span></div>')],
  opcje: ['Opcje', () => `<div class="wiersz glosy"><b>Dźwięk</b>${Object.entries(DZWIEKI).map(([k, [n, d]]) => `<div><label for="gl-${k}">${n}<small>${d}</small></label><input type="range" id="gl-${k}" data-gl="${k}" min="0" max="100" step="5" value="${S[k] ? S.glos[k] : 0}"><output>${S[k] ? S.glos[k] : 0}%</output>${guzik('wycisz', k, S[k] ? 'Wycisz' : 'Włącz', false, 'cicho')}</div>`).join('')}</div><div class="wiersz glosy"><b>Grafika</b><div><label for="ziem">Ziemniak<small>Im dalej, tym gorsza grafika i szybsza gra</small></label><input type="range" id="ziem" min="0" max="100" step="5" value="${ziemniak}"><output>${ziemniak}%</output><small id="ziemN">${ziemN()}</small></div></div><div class="pasek"><div>${guzik('shadery', 0, 'Shadery: ' + (SHADERY.wl ? 'włączone' : 'wyłączone'), false, 'cicho')}${guzik('jezyk', 0, JEZYK === 'en' ? 'Język: polski' : 'Language: English', false, 'cicho')}${guzik('obraz', 0, 'Obraz: ' + OBRAZY[obraz], false, 'cicho')}${guzik('foto', 0, 'Tryb zdjęć (P)', false, 'cicho')}${guzik('blask', 0, 'Efekty: ' + BLASK.TRYBY[BLASK.tryb], false, 'cicho')}${SIEC.nick ? guzik('ukryj', 0, 'Inni gracze: ' + (S.ukryj ? 'ukryci' : 'widoczni'), false, 'cicho') + guzik('efInni', 0, 'Efekty wędek innych: ' + (S.efInni ? 'włączone' : 'wyłączone'), false, 'cicho') + guzik('bezHandlu', 0, 'Zaproszenia do handlu: ' + (S.bezHandlu ? 'wyłączone' : 'włączone'), false, 'cicho') + guzik('wyloguj', 0, 'Wyloguj', false, 'cicho') : ''}</div></div>${SIEC.nick ? '<p>Grasz jako <b>' + SIEC.nick + '</b>. Postęp zapisuje się na twoim koncie.</p>' : ''}${zaciecia.length ? '<p>Zacięcia: ' + zaciecia.length + '. Ostatnie: ' + zaciecia.slice(-4).map(q => q.kiedy + ' ' + q.ms + ' ms (kod ' + q.kod + ' ms, sieć ' + q.siec + ')').join('; ') + '</p><div>' + guzik('kopiujZac', 0, 'Kopiuj zacięcia', false, 'cicho') + '</div>' : ''}<p>Złowione ryby: ${kasa(S.zlowione)}. Zarobek ze skupu: ${kasa(S.zarobek)} monet.</p><div class="wiersz"><b>Sterowanie</b><span>A i D lub strzałki: ruch. Spacja lub klik: rzut, zacięcie i hol. E: użyj. Esc: zamknij okno.</span></div>${SIEC.nick ? '' : `<div class="wiersz"><b>Kod zapisu</b><span>Gra zapisuje się sama w tej przeglądarce. Kodem przeniesiesz ją na inne urządzenie.</span><textarea id="kod" aria-label="Kod zapisu" spellcheck="false">${btoa(JSON.stringify(S))}</textarea><div class="pasek"><div>${guzik('kopiuj', 0, 'Kopiuj kod')}${guzik('wczytaj', 0, 'Wczytaj wklejony kod', false, 'cicho')}</div></div></div>`}<div>${guzik('reset', 0, reset ? 'Na pewno? Kliknij, by skasować grę' : 'Zacznij od nowa', false, reset ? '' : 'cicho')}</div>`],
};
let wroc = null;
function otworz(n) {
  if (!gra || !['spokoj', 'czeka'].includes(R.st)) return; if (R.st === 'czeka') zwin();
  if (!panel) wroc = document.activeElement; klaw.l = klaw.p = false; reset = false; panel = n; $('panel').hidden = false; maluj(true); $('pX').focus(); hud();
}
// Miniatury rysują się dopiero, gdy je widać: Sprzęt i Atlas mają ich ponad 200, a rysowanie wszystkich po każdym kliknięciu zatrzymywało grę
const widze = window.IntersectionObserver ? new IntersectionObserver(l => { for (const q of l) if (q.isIntersecting) { widze.unobserve(q.target); if (q.target.isConnected) miniatura(q.target); } }, { root: $('pTresc'), rootMargin: '400px' }) : null;
function maluj(gora) {
  const mal0 = performance.now(), p = PANELE[panel], y = $('pTresc').scrollTop; $('pTyt').textContent = p[0]; const gr = GRUPY.find(g => g[panel]); $('pKarty').hidden = !gr; $('pKarty').innerHTML = gr ? Object.entries(gr).map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === panel}">${n}</button>`).join('') : ''; { const w = $('pKarty'), q = w.querySelector('[aria-pressed="true"]'); if (q) w.scrollLeft = q.offsetLeft - w.offsetLeft - (w.clientWidth - q.offsetWidth) / 2; } WYGLAD.id = S.stroj; $('pTresc').innerHTML = p[1](); $('pTresc').scrollTop = gora ? 0 : y;
  if (widze) widze.disconnect(); const dolOkna = innerHeight + 40; let nizej = false;
  for (const e of $('pTresc').querySelectorAll('canvas')) { if (e.id === 'akwCv') continue; if (widze && !nizej) { const q = e.getBoundingClientRect(); if (q.top > dolOkna) nizej = true; else if (q.bottom > -40) { miniatura(e); continue; } } if (widze) widze.observe(e); else miniatura(e); }
  malMs = Math.max(malMs, performance.now() - mal0);
}
function miniatura(e) {
  { const k = e.getContext('2d');
    if (e.dataset.mapa) BLASK.pocztowka(k, +e.dataset.mapa, 600, 200, 1);
    else if (e.dataset.wedka) kartaWedki(k, +e.dataset.wedka, 1);
    else if (e.dataset.stroj) { tloKarty(k, Object.keys(STROJE).indexOf(e.dataset.stroj)); k.fillStyle = '#c99560'; k.fillRect(0, 128, 300, 22); k.save(); k.translate(140, 130); k.scale(1.42, 1.42); WYGLAD.id = e.dataset.stroj; rysujWydre(k, 0, 0, 1, 1, false, { kat: -.95, ugiecie: 6, i: S.wedka }); WYGLAD.id = S.stroj; k.restore(); }
    else if (e.dataset.danie) { const g = k.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#2f7f88'); g.addColorStop(1, '#174f59'); k.fillStyle = g; k.fillRect(0, 0, 300, 150); k.fillStyle = '#a4683a'; k.fillRect(0, 112, 300, 38); k.fillStyle = '#c98951'; k.fillRect(0, 112, 300, 6); k.save(); k.translate(150, 90); rysujDanie(k, e.dataset.danie, 1); k.restore(); }
    else if (e.dataset.relikt) { tlo(k, 300, 150, STREFY[e.dataset.relikt], e.dataset.cien); k.save(); k.translate(150, 75); k.scale(1.35, 1.35); if (e.dataset.cien) k.filter = 'brightness(0) opacity(.45)'; rysujRelikt(k, +e.dataset.relikt); k.restore(); }
    else if (e.dataset.znaczek) { const i = +e.dataset.znaczek; k.fillStyle = '#2f5a5e'; k.fillRect(0, 0, 300, 150); rysujZnaczek(k, i, 300, 150, (x, y, w, h) => { k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); k.translate(x, y); k.scale(w / 300, h / 150); tloKarty(k, i >> 1); k.restore(); }); }
    else if (e.dataset.zw) { tloKarty(k, Object.keys(ALBUM_ZW).indexOf(e.dataset.zw)); k.fillStyle = '#6fae5c'; k.fillRect(0, 122, 300, 28); k.fillStyle = '#8fc874'; k.fillRect(0, 122, 300, 4); k.save(); k.translate(148, 125 + 51 * 2.6); k.scale(2.6, 2.6); rysujZw(k, e.dataset.zw, { x: 0, kier: 1, T: 1, i: 1, f: .4, n: 0, ucieka: false, cn: q => q, typ: 'piasek' }); k.restore(); }
    else if (e.dataset.komp) { tloKarty(k, Object.keys(KOMPANI).indexOf(e.dataset.komp)); k.fillStyle = '#6fae5c'; k.fillRect(0, 122, 300, 28); k.fillStyle = '#8fc874'; k.fillRect(0, 122, 300, 4); k.save(); k.translate(142, e.dataset.komp === 'iskra' ? 176 : 126); k.scale(2.7, 2.7); rysujKompana(k, e.dataset.komp, 0, 0, 1, 1); k.restore(); }
    else if (e.dataset.wl) { const f = RYBA[e.dataset.wl] || WLADCY[e.dataset.wl]; tlo(k, 300, 150, STREFY[f.z], e.dataset.cien); rysujRybe(k, f, 150, 78, 190, 1, { cien: e.dataset.cien && '#0b2a30' }); }
    else if (e.dataset.ryba) { const f = RYBA[e.dataset.ryba], s = STREFY[f.z]; const mu = MUTACJE[e.dataset.mut], rk = mu ? Math.max(f.r, mu.x >= 20 ? 5 : mu.x >= 10 ? 4 : mu.x >= 5 ? 3 : 2) : f.r; if (BLASK.poziom && !e.dataset.cien && rk > 1) { k.save(); k.scale(300 / 840, 150 / 440); BLASK.karta(k, 1 + f.h * .13, rk, f.bestia ? '#ffc83d' : RZADKOSCI[rk].k, s.woda, false); k.restore(); } else tlo(k, 300, 150, s, e.dataset.cien); rysujRybe(k, f, 150, 78, 150, 1, { mut: e.dataset.mut, cien: e.dataset.cien && '#0b2a30' }); }
    else if (e.dataset.przyneta) rysujPrzynete(k, e.dataset.przyneta);
    else if (e.dataset.event) rysujEvent(k, e.dataset.event);
    else if (e.dataset.pano) rysujPano(k, e.width, e.height);
    else if (e.dataset.osi) rysujMedal(k, e.dataset.osi, +e.dataset.st, +e.dataset.ile);
    else if (e.dataset.lup) rysujLup(k, e.dataset.lup, +e.dataset.ile);
    else if (e.dataset.gracz) rysujPortret(k, e.dataset.gracz);
    else if (e.dataset.postac) rysujPostac(k, e.dataset.postac);
    else if (e.dataset.fala) rysujFale(k, e.width, e.height);
    else if (e.dataset.pusta) rysujPusta(k);
    else if (e.dataset.sprzet) rysujSprzet(k, e.dataset.sprzet, S.nur[e.dataset.sprzet]);
    else if (e.dataset.talent) { tloRuny(k); rysujTalent(k, 150, 75, e.dataset.talent, tal(e.dataset.talent), talMax()); }
    else if (e.dataset.runa) { tloRuny(k); rysujRune(k, 150, 76, e.dataset.runa, 1.55); }
    else if (e.dataset.puchar) { tloKarty(k, [0, 1, 5, 11, 20, 24][+e.dataset.puchar] ?? 0); rysujPuchar(k, 150, 132, +e.dataset.puchar); }
    else { if (BLASK.poziom) tloKarty(k, +e.dataset.lodz); else { k.fillStyle = '#8fd0d4'; k.fillRect(0, 0, 300, 150); } k.save(); k.translate(150, 116); k.scale(.95, .95); rysujLodz(k, +e.dataset.lodz, 0, 0, 1, 1, false); rysujLodz(k, +e.dataset.lodz, 0, 0, 1, 1, true); k.restore(); const wl = BLASK.poziom ? STREFY[+e.dataset.lodz % STREFY.length].woda : ['#2f9c9a', '#2f9c9a'], gl = k.createLinearGradient(0, 122, 0, 150); gl.addColorStop(0, wl[0]); gl.addColorStop(1, wl[1]); k.fillStyle = gl; k.fillRect(0, 122, 300, 30); k.fillStyle = '#ffffff90'; k.fillRect(0, 122, 300, 1.6); } }
}
// Puchar turnieju: im wyższy, tym większy i bogatszy
function rysujPuchar(k, x, y, nr) {
  const [a, b, d] = [['#d8956a', '#a8663f', '#6fd0c8'], ['#dfe8ee', '#9fb0bc', '#5fb8ff'], ['#ffd45f', '#d89a2a', '#4f9fe8'], ['#c8b8ff', '#8a74d8', '#ffffff'], ['#ffb45f', '#d8662f', '#ff5f7f'], ['#8ff0e0', '#3fa8b8', '#ff9fe0']][nr] || ['#ffd45f', '#d89a2a', '#ffffff'], h = 62 + nr * 7, w = 25 + nr * 2.4, g = y - h;
  if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, x, g + h * .3, 62 + nr * 7, a, .75));
  prost(k, x - w * .85, y - 11, w * 1.7, 11, 3, '#4a3428'); prost(k, x - w * .6, y - 18, w * 1.2, 8, 3, b); prost(k, x - 4, y - 34, 8, 18, 2, b); owal(k, x, y - 32, 8, 4.5, a);
  k.strokeStyle = b; k.lineWidth = 5; for (const s of [-1, 1]) { k.beginPath(); k.ellipse(x + s * w * .98, g + h * .24, w * .42, h * .17, 0, 0, 7); k.stroke(); }
  k.fillStyle = a; k.beginPath(); k.moveTo(x - w, g); k.bezierCurveTo(x - w, g + h * .42, x - w * .4, y - 34, x, y - 32); k.bezierCurveTo(x + w * .4, y - 34, x + w, g + h * .42, x + w, g); k.fill();
  k.save(); k.clip(); k.globalAlpha = .5; k.fillStyle = b; k.fillRect(x + w * .35, g, w, h); k.globalAlpha = .65; k.fillStyle = '#ffffff'; k.fillRect(x - w * .66, g, w * .2, h); k.restore();
  owal(k, x, g, w, 6, b); owal(k, x, g, w * .84, 4, '#3a2a3a'); owal(k, x, g + h * .27, 9, 7, d); wielokat(k, [[x - 7, g + h * .27], [x - 15, g + h * .27 - 6], [x - 15, g + h * .27 + 6]], d); owal(k, x + 4, g + h * .27 - 1.5, 1.6, 1.6, '#1a1412');
  for (let i = 0; i < nr; i++) gwiazda(k, x + (i - (nr - 1) / 2) * 15, g - 14 - Math.sin((i + .5) / nr * 3.14) * 9, 5.5, i % 2 ? '#ffffff' : a, i);
}
// Kamień z wyrytym znakiem: kolor i linie znaku w polu -20..20; im rzadsza runa, tym mocniejszy blask
const ZNAKI_RUN = {
  prad: ['#6fd8ff', [[-16, -8], [-6, -14], [4, -6], [16, -12]], [[-16, 6], [-6, 0], [4, 8], [16, 2]]], fart: ['#7fe89f', [[0, 16], [0, -4], [-12, -14]], [[0, -4], [12, -14]], [[-10, 4], [10, 4]]], chwyt: ['#ffc86f', [[-14, -14], [-14, 10], [0, 16], [14, 10], [14, -14]]],
  spokoj: ['#a8c8ff', [[-16, 0], [16, 0]], [[-9, 9], [9, 9]], [[-9, -9], [9, -9]]], sila: ['#ff9f6f', [[-14, 14], [0, -14], [14, 14]], [[-7, 2], [7, 2]]], polysk: ['#ff9fe0', [[0, -17], [0, 17]], [[-17, 0], [17, 0]], [[-9, -9], [9, 9]], [[9, -9], [-9, 9]]], kupiec: ['#ffd84f', [[0, -16], [14, 0], [0, 16], [-14, 0], [0, -16]], [[0, -6], [0, 6]]],
  zorza: ['#6fffd0', [[-16, 12], [-10, -14], [-4, 10]], [[2, 12], [8, -14], [14, 10]]], ped: ['#8fe0ff', [[-14, -12], [-2, 0], [-14, 12]], [[2, -12], [14, 0], [2, 12]]], rakieta: ['#ff6f5f', [[0, -18], [10, 0], [0, -4], [-10, 0], [0, -18]], [[0, 4], [0, 17]], [[-8, 8], [-8, 15]], [[8, 8], [8, 15]]],
  wir: ['#5fc8e8', [[14, -4], [6, -14], [-8, -12], [-14, 2], [-4, 13], [8, 8], [6, -2], [-2, -2]]], gora: ['#c8b8a0', [[-17, 13], [-5, -13], [3, 2], [8, -6], [17, 13], [-17, 13]]], alchemia: ['#c88fff', [[-5, -16], [-5, -4], [-14, 13], [14, 13], [5, -4], [5, -16]], [[-9, 4], [9, 4]]], krol: ['#ffcf3f', [[-15, 12], [-15, -10], [-6, 1], [0, -15], [6, 1], [15, -10], [15, 12], [-15, 12]]],
  legenda: ['#ffffff', [[0, -18], [5, -5], [18, -4], [8, 5], [11, 17], [0, 10], [-11, 17], [-8, 5], [-18, -4], [-5, -5], [0, -18]]],
};
function rysujRune(k, x, y, id, m = 1, t = 1) {
  const [kol, ...linie] = ZNAKI_RUN[id] || ['#ffffff', [[-12, 0], [12, 0]]], rz = 1 - Math.min(1, (RUNY[id]?.waga || 10) / 22), bl = BLASK.poziom; k.save(); k.translate(x, y); k.scale(m, m);
  if (bl) BLASK.dodaj(k, () => BLASK.swiec(k, 0, 0, 44 + rz * 34, kol, .35 + rz * .5));
  wielokat(k, [[-25, 27], [-33, 5], [-25, -25], [-4, -36], [21, -29], [33, -4], [27, 25], [3, 34]], '#2c3440'); wielokat(k, [[-22, 22], [-28, 4], [-21, -22], [-4, -31], [18, -25], [28, -4], [23, 20], [2, 28]], '#4d5968'); wielokat(k, [[-21, -22], [-4, -31], [18, -25], [6, -19], [-12, -15]], '#6f7d8c');
  k.scale(.82, .82); for (const l of linie) { lamana(k, l, '#1c222c', 7.5); lamana(k, l, kol, 4); } if (bl) BLASK.dodaj(k, () => { k.globalAlpha = .5 + .25 * Math.sin(t * 2); for (const l of linie) lamana(k, l, kol, 9); }); k.globalAlpha = 1; k.restore();
}
// Medal perku: kolor grupy, własny znak i pierścień, który zapełnia się punktami
const ZNAKI_TAL = {
  fart: [[[0, 15], [0, 0]], [[0, 0], [-12, -3], [-8, -13], [0, -6], [8, -13], [12, -3], [0, 0]]], odmiana: [[[-14, 12], [6, -8]], [[2, -12], [12, -14], [10, -4], [2, -12]], [[-14, -10], [-8, -10]], [[8, 10], [14, 10]]], wielkie: [[[-16, 0], [-4, -10], [9, -4], [16, -11], [16, 11], [9, 4], [-4, 10], [-16, 0]]],
  perlarz: [[[-15, 4], [-10, 13], [10, 13], [15, 4], [-15, 4]], [[-5, -4], [0, -10], [5, -4], [0, 1], [-5, -4]]], chwyt: [[[-13, -10], [-13, 8], [0, 14], [13, 8], [13, -10]], [[-5, -12], [-5, 0]], [[5, -12], [5, 0]]], spokoj: [[[-15, -6], [-5, -10], [5, -6], [15, -10]], [[-15, 5], [-5, 1], [5, 5], [15, 1]], [[-9, 14], [9, 12]]],
  krzepa: [[[-15, 0], [15, 0]], [[-12, -10], [-12, 10]], [[12, -10], [12, 10]], [[-17, -5], [-17, 5]], [[17, -5], [17, 5]]], zaciecie: [[[4, -16], [-8, 2], [2, 2], [-4, 16], [10, -4], [0, -4], [4, -16]]], handel: [[[0, -15], [0, 15]], [[10, -9], [-6, -10], [-9, -3], [9, 3], [6, 10], [-10, 9]]],
  nauka: [[[0, -8], [-15, -12], [-15, 9], [0, 13], [15, 9], [15, -12], [0, -8], [0, 13]]], akwarysta: [[[-15, -11], [-15, 13], [15, 13], [15, -11]], [[-7, 2], [0, -4], [7, 2], [0, 7], [-7, 2]]], zeglarz: [[[-15, 7], [-9, 14], [9, 14], [15, 7], [-15, 7]], [[0, 5], [0, -16], [12, 1], [0, 1]]],
  szybkie: [[[-14, -11], [-3, 0], [-14, 11]], [[0, -11], [11, 0], [0, 11]]], cierpliwosc: [[[-11, -15], [11, -15], [-11, 15], [11, 15], [-11, -15]]], pluca: [[[-12, 6], [-15, 0], [-12, -6], [-6, -8], [0, -4], [2, 2], [-2, 8], [-8, 9], [-12, 6]], [[8, -8], [12, -12], [16, -8], [12, -4], [8, -8]], [[7, 12], [10, 9], [13, 12], [10, 15], [7, 12]]],
  showman: [[[0, -16], [4, -5], [16, -4], [7, 3], [10, 15], [0, 8], [-10, 15], [-7, 3], [-16, -4], [-4, -5], [0, -16]]], pogromca: [[[-14, 11], [-14, -10], [-5, 0], [0, -14], [5, 0], [14, -10], [14, 11], [-14, 11]]], kucharz: [[[-15, 1], [15, 1], [10, 13], [-10, 13], [-15, 1]], [[-6, -5], [-3, -10], [-6, -15]], [[5, -5], [8, -10], [5, -15]]], rozped: [[[-15, 12], [-5, 1], [2, 7], [15, -12]], [[5, -12], [15, -12], [15, -2]]],
};
function rysujTalent(k, x, y, id, m, max) {
  const T = TALENTY[id], [a, b, d] = { 'Łowca': ['#5fe0a8', '#1f7f66', '#d8ffe8'], 'Siłacz': ['#ff9a5f', '#a84a2a', '#fff0d8'], 'Kupiec': ['#ffd24f', '#a8741f', '#fffbe0'] }[T.g], u = m / max, linie = ZNAKI_TAL[id] || [[[0, -15], [15, 0], [0, 15], [-15, 0], [0, -15]]];
  if (BLASK.poziom && m) BLASK.dodaj(k, () => BLASK.swiec(k, x, y, 66 + u * 46, a, .35 + u * .6));
  owal(k, x, y, 47, 47, '#0a1526'); k.lineWidth = 6; k.lineCap = 'round'; k.strokeStyle = '#ffffff26'; k.beginPath(); k.arc(x, y, 43, 0, 6.29); k.stroke(); if (m) { k.strokeStyle = a; k.beginPath(); k.arc(x, y, 43, -1.571, -1.571 + 6.283 * u); k.stroke(); }
  owal(k, x, y, 35, 35, m ? b : '#33415a'); owal(k, x, y - 2, 32, 31, m ? mieszaj(b, a, .45) : '#445470'); k.save(); k.translate(x, y); k.lineJoin = 'round'; for (const l of linie) { lamana(k, l, '#00000040', 7); lamana(k, l, m ? d : '#9fb0c8', 3.8); } k.restore();
}
// Sprzęt do nurkowania: kolor i blask rosną z poziomem
const KOLORY_NUR = [['#8a96a0', '#5f6a74'], ['#c8925a', '#8a5a30'], ['#b8c8d4', '#7a8c9a'], ['#4fc8b8', '#22857c'], ['#5f9fff', '#2f5fc0'], ['#b07fff', '#6f42c0'], ['#ffd24f', '#c8861f']];
function rysujSprzet(k, id, m) {
  const g = k.createLinearGradient(0, 0, 0, 150), [a, b] = KOLORY_NUR[Math.min(m, 6)], j = mieszaj(a, '#ffffff', .5); g.addColorStop(0, '#2f8fa0'); g.addColorStop(1, '#0c2c48'); k.fillStyle = g; k.fillRect(0, 0, 300, 150);
  if (BLASK.poziom) BLASK.dodaj(k, () => { BLASK.swiec(k, 150, 75, 90 + m * 12, a, .15 + m * .1); for (let i = 0; i < 4; i++) { k.save(); k.translate(60 + i * 62, -10); k.rotate(1.75); k.globalAlpha = .16; BLASK.smuga(k, 0, 170, 0, 34, '#bff4ff'); k.restore(); } });
  for (let i = 0; i < 9; i++) { k.globalAlpha = .5; k.strokeStyle = '#d8fbff'; k.lineWidth = 1.5; k.beginPath(); k.arc((i * 83 + 26) % 290, (i * 47 + 18) % 140, 2 + i % 4 * 1.5, 0, 7); k.stroke(); } k.globalAlpha = 1; k.save(); k.translate(150, 78);
  if (id === 'butla') {
    for (const x of m > 2 ? [-19, 19] : [0]) { prost(k, x - 16, -38, 32, 88, [15, 15, 7, 7], b); prost(k, x - 16, -38, 22, 88, [15, 4, 4, 7], a); prost(k, x - 11, -28, 5, 62, 3, j); prost(k, x - 16, -4, 32, 7, 0, '#22303a'); prost(k, x - 16, 26, 32, 7, 0, '#22303a'); prost(k, x - 5, -50, 10, 14, 3, '#c8d4dc'); }
    prost(k, m > 2 ? -26 : -13, -56, m > 2 ? 52 : 26, 8, 4, '#8a98a4'); k.strokeStyle = '#1c2830'; k.lineWidth = 5; k.lineCap = 'round'; k.beginPath(); k.moveTo(m > 2 ? 26 : 13, -52); k.bezierCurveTo(70, -58, 76, -6, 54, 14); k.stroke(); prost(k, 43, 10, 22, 16, 6, '#2c3a44'); owal(k, 54, 18, 5, 5, a);
  } else if (id === 'pletwy') {
    for (const [x, o] of [[-32, -.16], [32, .16]]) { k.save(); k.translate(x, 0); k.rotate(o); wielokat(k, [[-10, -12], [10, -12], [25, 50], [12, 43], [0, 52], [-12, 43], [-25, 50]], a); wielokat(k, [[2, -12], [10, -12], [25, 50], [12, 43], [2, 51]], b); for (const q of [-9, 0, 9]) lamana(k, [[q * .5, -4], [q * 1.4, 38]], j, 2.5); prost(k, -13, -48, 26, 42, [12, 12, 6, 6], '#22303a'); prost(k, -8, -45, 16, 16, 7, '#0c171f'); prost(k, -14, -24, 28, 7, 3, a); k.restore(); }
  } else {
    if (BLASK.poziom) BLASK.dodaj(k, () => { k.save(); k.translate(28, 0); BLASK.smuga(k, 0, 150, 0, 60 + m * 12, '#fff0b0'); k.restore(); BLASK.swiec(k, 34, 0, 34 + m * 7, '#fff0b0', .55 + m * .07); });
    prost(k, -58, -13, 66, 26, 9, b); prost(k, -58, -13, 66, 14, [9, 9, 0, 0], a); for (let i = 0; i < 4; i++) prost(k, -48 + i * 11, -13, 4, 26, 1, '#22303a'); wielokat(k, [[6, -14], [28, -25], [28, 25], [6, 14]], '#22303a'); owal(k, 29, 0, 7, 24, a); owal(k, 30, 0, 5, 19, '#fff8d8'); prost(k, -26, -21, 15, 9, 3, '#e0563c');
  }
  k.restore();
}
// Baner Nowej Fali: zachód słońca i wielka, załamująca się fala
function rysujFale(k, W, H) {
  const g = k.createLinearGradient(0, 0, 0, H), bl = BLASK.poziom; g.addColorStop(0, '#2a2466'); g.addColorStop(.45, '#c8507f'); g.addColorStop(.75, '#ffb060'); g.addColorStop(1, '#ffe0a0'); k.fillStyle = g; k.fillRect(0, 0, W, H);
  owal(k, W * .24, H * .66, 46, 46, '#fff0b8'); if (bl) BLASK.dodaj(k, () => { BLASK.swiec(k, W * .24, H * .66, 240, '#ffb45f', .8); for (let i = 0; i < 7; i++) { k.save(); k.translate(W * .24, H * .66); k.rotate(-2.9 + i * .42); k.globalAlpha = .3; BLASK.smuga(k, 40, 460, 0, 60, '#ffe0a0'); k.restore(); } });
  for (let i = 0; i < 26; i++) owal(k, (i * 197) % W, (i * 61) % (H * .35), 1 + i % 2, 1 + i % 2, '#ffffffaa');
  k.fillStyle = '#1f5f8f'; k.fillRect(0, H * .76, W, H); for (let i = 0; i < 12; i++) owal(k, W * .24 + Math.sin(i * 2.3) * 34, H * .78 + i * 5, 40 - i * 2, 1.8, '#ffe0a088');
  const w = k.createLinearGradient(0, H * .1, 0, H); w.addColorStop(0, '#8ff0e0'); w.addColorStop(.35, '#2fa8b8'); w.addColorStop(1, '#0f3f6f'); k.fillStyle = w;
  k.beginPath(); k.moveTo(W * .3, H); k.bezierCurveTo(W * .5, H * .96, W * .54, H * .5, W * .68, H * .22); k.bezierCurveTo(W * .74, H * .08, W * .87, H * .06, W * .91, H * .3); k.bezierCurveTo(W * .86, H * .2, W * .79, H * .28, W * .8, H * .46); k.bezierCurveTo(W * .82, H * .72, W * .92, H * .84, W, H * .82); k.lineTo(W, H); k.fill();
  k.lineCap = 'round'; for (let i = 0; i < 6; i++) { k.strokeStyle = '#c8fff44d'; k.lineWidth = 3; k.beginPath(); k.moveTo(W * (.4 + i * .055), H * .99); k.bezierCurveTo(W * (.55 + i * .035), H * .86, W * (.6 + i * .025), H * .5, W * (.7 + i * .018), H * (.26 + i * .03)); k.stroke(); }
  for (let i = 0; i < 24; i++) { const u = i / 23, x = W * (.66 + u * .25), y = H * (.23 - Math.sin(u * 2.7) * .13 + u * .06), r = 8 + (i * 7 % 9); owal(k, x, y, r, r * .8, i % 3 ? '#ffffff' : '#d8f8ff'); }
  for (let i = 0; i < 30; i++) owal(k, W * (.7 + (i * 37 % 100) / 380), H * (.04 + (i * 53 % 100) / 260), 1.5 + i % 3, 1.5 + i % 3, '#ffffffcc'); if (bl) BLASK.dodaj(k, () => BLASK.swiec(k, W * .78, H * .2, 150, '#8ff0e0', .5));
}
// Pusta siatka na pomoście, żeby okno nie było puste
function rysujPusta(k) {
  tloKarty(k, S.tryb === 'lad' ? 0 : strefa(S.x)); prost(k, 0, 122, 300, 10, 0, '#c99560'); prost(k, 0, 130, 300, 20, 0, '#8a5f38'); for (let i = 0; i < 6; i++) prost(k, 24 + i * 52, 122, 2, 28, 0, '#5a3f2b');
  k.strokeStyle = '#6d4a30'; k.lineWidth = 6; k.lineCap = 'round'; k.beginPath(); k.moveTo(178, 58); k.lineTo(252, 28); k.stroke(); k.fillStyle = '#f3e6c833'; k.beginPath(); k.moveTo(106, 62); k.quadraticCurveTo(108, 122, 142, 121); k.quadraticCurveTo(176, 122, 178, 62); k.fill(); k.save(); k.clip(); k.strokeStyle = '#fff1d2'; k.lineWidth = 1.6; for (let i = -8; i < 20; i++) { k.beginPath(); k.moveTo(90 + i * 11, 52); k.lineTo(150 + i * 11, 126); k.moveTo(150 + i * 11 - 60, 126); k.lineTo(210 + i * 11 - 60, 52); k.stroke(); } k.restore();
  k.strokeStyle = '#d9a24f'; k.lineWidth = 6; k.beginPath(); k.ellipse(142, 61, 37, 10, 0, 0, 7); k.stroke(); if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, 142, 80, 80, '#fff0c0', .3));
}
// Portret postaci z fabuły na tle jej ulubionego łowiska
const POSTACIE = { 'Czapla': ['czapla', 0], 'Bóbr': ['bobr', 1], 'Żółw': ['zolw', 3], 'Sowa': ['sowa', 6], 'Kapitan': ['kapitan', 2], 'Szop': ['szop', 7] };
function rysujPostac(k, kto) {
  const [id, nr] = POSTACIE[kto] || POSTACIE['Czapla']; tloKarty(k, nr); prost(k, 0, 128, 300, 22, 0, '#c99560'); prost(k, 0, 134, 300, 16, 0, '#8a5f38'); if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, 150, 84, 100, '#fff0c0', .4)); k.save(); k.translate(150, 130);
  if (id === 'kapitan') { const st = WYGLAD.id; k.scale(1.5, 1.5); WYGLAD.id = 'kapitan'; rysujWydre(k, 0, 0, 1, 1, false, { kat: -.95, ugiecie: 6, i: 0 }); WYGLAD.id = st; }
  else if (id === 'szop') {
    owal(k, 34, -22, 13, 30, '#5a6470', .5); for (let i = 0; i < 3; i++) owal(k, 38 - i * 5, -36 + i * 13, 11, 4, '#2c333c', .5); owal(k, 0, -28, 27, 31, '#8a94a0'); owal(k, 0, -22, 17, 22, '#dfe5ea'); owal(k, -11, -3, 11, 5, '#2c333c'); owal(k, 11, -3, 11, 5, '#2c333c');
    owal(k, -19, -88, 9, 11, '#5a6470'); owal(k, 19, -88, 9, 11, '#5a6470'); owal(k, 0, -70, 29, 24, '#9aa4b0'); owal(k, -12, -70, 12, 9, '#2c333c', -.25); owal(k, 12, -70, 12, 9, '#2c333c', .25); owal(k, 0, -60, 12, 9, '#f2f5f7'); owal(k, -11, -71, 4, 5, '#fff'); owal(k, 11, -71, 4, 5, '#fff'); owal(k, -10, -70, 2.2, 3, '#10131f'); owal(k, 12, -70, 2.2, 3, '#10131f'); owal(k, 0, -64, 4, 3, '#10131f');
  } else { k.scale(1.65, 1.65); rysujSprzedawce(k, id, 0, 0, 1); }
  k.restore();
}
// Panorama na mapie: całe jawne morze od lewej do prawej, z wyspami i łódką gracza; dalej niż odkryte leży mgła
function rysujPano(k, w, h) {
  const px = x => ogr((x + 900) / (KONIEC + 900), 0, 1) * w, y = h * .5, l = STREFY.slice(0, TAJNE), pas2 = (nr, a) => { const g = k.createLinearGradient(0, 0, w, 0); l.forEach((s, i) => g.addColorStop(ogr((px(s.od) + px(s.do)) / 2 / w, 0, 1), a ? mieszaj(s.woda[nr], '#ffffff', a) : s.woda[nr])); return g; };
  k.fillStyle = pas2(0, .72); k.fillRect(0, 0, w, h); const slo = k.createRadialGradient(w * .5, 14, 4, w * .5, 14, 170); slo.addColorStop(0, '#fff6cfcc'); slo.addColorStop(1, '#fff6cf00'); k.fillStyle = slo; k.fillRect(0, 0, w, y);
  k.fillStyle = '#ffffff9c'; for (let i = 0; i < 9; i++) { const x = (i * 131 + 50) % w, q = 13 + i % 3 * 5; owal(k, x, 17 + i % 4 * 5, q * 1.7, q * .5, '#ffffff9c'); owal(k, x + q * .7, 13 + i % 4 * 5, q, q * .5, '#ffffff9c'); }
  const fala = (dy, wz, kol) => { k.fillStyle = kol; k.beginPath(); k.moveTo(0, h); for (let x = 0; x <= w; x += 10) k.lineTo(x, y + dy + Math.sin(x * .045 + wz) * 2.5); k.lineTo(w, h); k.fill(); };
  fala(0, 0, pas2(0, 0)); fala(16, 2, pas2(1, .14)); fala(34, 4, pas2(1, 0)); k.strokeStyle = '#ffffffb0'; k.lineWidth = 2; k.beginPath(); for (let x = 0; x <= w; x += 10) k.lineTo(x, y + Math.sin(x * .045) * 2.5); k.stroke();
  WYSPY.slice(0, TAJNE).forEach((q, i) => { const a = px(q.p0), b = px(q.p1), x = (a + b) / 2, r = Math.max(17, (b - a) / 2 + 4), c1 = mieszaj(l[i].piach, '#ffffff', .15); owal(k, x, y + 4, r, 11, mieszaj(l[i].piach, l[i].woda[1], .35)); owal(k, x, y, r, 8, c1); k.fillStyle = ['#4f9a68', '#ff9f8a', '#7f8f98', '#e6f6ff', '#b8492f', '#5f6fa8', '#c79cff', '#a8543f', '#ffd97a'][i % 9]; k.beginPath(); k.moveTo(x - 11, y - 4); k.lineTo(x, y - 24 - i % 3 * 4); k.lineTo(x + 11, y - 4); k.fill(); prost(k, x + 8, y - 13, 10, 9, 2, '#fff1d2'); wielokat(k, [[x + 6, y - 13], [x + 13, y - 19], [x + 20, y - 13]], '#ff6a4d'); });
  if (S.dalej < TAJNE - 1) { const m = px(l[S.dalej].do), g = k.createLinearGradient(m - 30, 0, m + 40, 0); g.addColorStop(0, '#dfe8ec00'); g.addColorStop(1, '#dfe8ecd9'); k.fillStyle = g; k.fillRect(m - 30, 0, w - m + 30, h); }
  if (strefa(S.x) >= TAJNE) return; const x = ogr(px(S.x), 26, w - 26); if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, x, y, 44, '#fff0c0', .8));
  k.save(); k.translate(x, y + 5); k.scale(.36, .36); rysujLodz(k, S.lodz, 0, 0, S.kier, 0, false); rysujWydre(k, 0, -6, S.kier, 1, false, { kat: -.95, ugiecie: 6, i: S.wedka }); rysujLodz(k, S.lodz, 0, 0, S.kier, 0, true); k.restore();
  wielokat(k, [[x - 8, y + 34], [x + 8, y + 34], [x, y + 22]], '#ff6a4d'); prost(k, x - 2.5, y + 33, 5, 14, 2, '#ff6a4d');
}
// Medal za osiągnięcie: linie znaku w polu -20..20, kolor zależy od zdobytego stopnia
const ZNAKI_OSI = {
  zlow: [[[-16, 0], [-6, -9], [6, -6], [16, 0], [6, 6], [-6, 9], [-16, 0]], [[-16, -8], [-10, 0], [-16, 8]]], atlas: [[[0, -11], [-15, -14], [-15, 10], [0, 13], [15, 10], [15, -14], [0, -11], [0, 13]]],
  mut: [[[-9, -16], [9, -5], [-9, 5], [9, 16]], [[9, -16], [-9, -5], [9, 5], [-9, 16]]], wedki: [[[-14, 15], [11, -15], [15, -4], [15, 5]], [[11, 5], [15, 10], [18, 5]]],
  lodzie: [[[-16, 5], [16, 5], [9, 14], [-9, 14], [-16, 5]], [[0, 5], [0, -16], [12, 0], [0, 0]]], poz: [[[-13, 3], [0, -9], [13, 3]], [[-13, 13], [0, 1], [13, 13]]],
  wladcy: [[[-15, 11], [-15, -9], [-6, 1], [0, -13], [6, 1], [15, -9], [15, 11], [-15, 11]]], kompani: [[[0, 14], [-14, 0], [-12, -10], [-5, -12], [0, -5], [5, -12], [12, -10], [14, 0], [0, 14]]],
  dania: [[[-15, 0], [15, 0], [10, 12], [-10, 12], [-15, 0]], [[-6, -6], [-3, -11], [-6, -16]], [[5, -6], [8, -11], [5, -16]]], fale: [[[-17, 2], [-9, -8], [0, 2], [9, -8], [17, 2]], [[-17, 13], [-9, 3], [0, 13], [9, 3], [17, 13]]],
  nurki: [[[-15, -7], [7, -7], [7, 5], [0, 5], [-4, 1], [-8, 5], [-15, 5], [-15, -7]], [[-4, 13], [13, 13], [13, -15]]], puchary: [[[-9, -14], [9, -14], [7, -1], [0, 5], [-7, -1], [-9, -14]], [[-9, -11], [-16, -9], [-8, -2]], [[9, -11], [16, -9], [8, -2]], [[0, 5], [0, 13]], [[-8, 14], [8, 14]]],
  bestie: [[[-16, 9], [-6, 7], [2, -15], [7, 7], [16, 9]], [[-12, 15], [12, 15]]], stroje: [[[-16, 9], [16, 9]], [[-10, 9], [-8, -11], [8, -11], [10, 9]], [[-9, 2], [9, 2]]], relikty: [[[-11, -13], [11, -13], [7, 0], [11, 14], [-11, 14], [-7, 0], [-11, -13]]],
};
Object.assign(ZNAKI_OSI, {
  wyprawy: [[[-14, 13], [-14, -11], [-5, -15], [5, -11], [14, -15], [14, 9], [5, 13], [-5, 9], [-14, 13]], [[-5, -15], [-5, 9]], [[5, -11], [5, 13]]],
  tropy: [[[5, 5], [15, 15]], [[7, -3], [4, -10], [-3, -13], [-10, -10], [-13, -3], [-10, 4], [-3, 7], [4, 4], [7, -3]]],
  pogodowe: [[[-15, -5], [4, -5], [9, -9], [6, -14], [1, -12]], [[-15, 2], [12, 2], [16, 6], [12, 11], [7, 9]], [[-11, 9], [0, 9]]],
});
function rysujMedal(k, id, st, ile) {
  tloRuny(k); const x = 150, y = 90, pel = st >= ile, p = !st ? 0 : pel ? 3 : st / ile <= .5 ? 1 : 2, [a, b, d] = [['#5d6b78', '#3a4652', '#93a3b0'], ['#d8956a', '#94542a', '#ffe0c8'], ['#dfe8ee', '#8496a5', '#ffffff'], ['#ffd45f', '#b87a00', '#fff6cf']][p];
  if (BLASK.poziom && st) BLASK.dodaj(k, () => { BLASK.swiec(k, x, y, 70 + p * 14, a, .4 + p * .15); if (pel) for (let i = 0; i < 7; i++) BLASK.swiec(k, x + Math.cos(i * .9) * 66, y + Math.sin(i * .9) * 50, 24, TECZA[i], .5); });
  for (const s of [-1, 1]) wielokat(k, [[x + s * 6, y - 26], [x + s * 24, y - 90], [x + s * 46, y - 90], [x + s * 26, y - 22]], st ? s < 0 ? '#ff6a4d' : '#d84a34' : '#4a5662');
  owal(k, x, y + 3, 46, 46, '#00000040'); owal(k, x, y, 45, 45, b); owal(k, x, y, 40, 40, a); owal(k, x, y, 33, 33, b); k.globalAlpha = .35; owal(k, x - 13, y - 25, 14, 6, '#ffffff'); k.globalAlpha = 1;
  k.save(); k.translate(x, y); k.scale(1.15, 1.15); k.strokeStyle = d; k.lineWidth = 3.6; k.lineCap = k.lineJoin = 'round'; for (const l of ZNAKI_OSI[id] || [[[0, -15], [4, -4], [15, -4], [6, 3], [9, 14], [0, 7], [-9, 14], [-6, 3], [-15, -4], [-4, -4], [0, -15]]]) { k.beginPath(); for (const q of l) k.lineTo(...q); k.stroke(); } k.restore();
  for (let i = 0; i < ile; i++) gwiazda(k, x + (i - (ile - 1) / 2) * 17, 142, 5.5, i < st ? '#ffd45f' : '#ffffff2e', 0);
}
// Łup z nurkowania: im więcej zebrane, tym większa kupka na dnie; puste pole jest przygaszone
function rysujLup(k, co, ile) {
  tlo(k, 300, 150, STREFY[strefa(S.x)]); const kol = { moneta: '#ffc83d', perla: '#ffb8dc', skrzynia: '#ffd76a' }[co];
  k.fillStyle = '#ffffff14'; for (const x of [60, 150, 235]) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x + 34, 0); k.lineTo(x - 16, 150); k.lineTo(x - 72, 150); k.fill(); }
  owal(k, 150, 152, 190, 34, '#e8cf9a'); if (!ile) k.globalAlpha = .3; else if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, 150, 88, 105, kol, .55));
  const mon = (x, y, r) => { owal(k, x, y + 2, r, r, '#b87a14'); owal(k, x, y, r, r, '#ffc83d'); owal(k, x, y, r * .62, r * .62, '#ffe08a'); }, stos = (n, f) => { let i = 0; for (let w = 0; i < n; w++) for (let j = 0; j < 7 - w && i < n && w < 7; j++, i++) f(150 + (j - (6 - w) / 2) * 25, 120 - w * 18); };
  if (co === 'moneta') stos(Math.min(18, Math.max(1, Math.ceil(ile / 2))), (x, y) => mon(x, y, 14));
  else if (co === 'perla') { k.fillStyle = '#d87fa8'; k.beginPath(); k.arc(150, 92, 50, .15, 2.99); k.fill(); k.fillStyle = '#f0a8c8'; k.beginPath(); k.arc(150, 74, 50, 3.29, 6.13); k.fill(); for (let i = 0; i < Math.min(6, Math.max(1, ile)); i++) { const x = 150 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 21, r = i ? 10 : 16; owal(k, x, 86, r, r, '#fff4fa'); owal(k, x - r * .3, 86 - r * .35, r * .28, r * .28, '#fff'); } }
  else for (let i = 0; i < Math.max(1, ile); i++) { const x = 150 + (i - (Math.max(1, ile) - 1) / 2) * 84, y = 92; prost(k, x - 36, y, 72, 38, 5, '#a4683a'); prost(k, x - 38, y - 20, 76, 24, 10, '#c98951'); if (ile) prost(k, x - 30, y - 1, 60, 6, 3, '#ffe08a'); k.fillStyle = '#7f4d28'; k.fillRect(x - 27, y, 6, 38); k.fillRect(x + 21, y, 6, 38); prost(k, x - 8, y - 4, 16, 17, 3, '#ffc83d'); }
  k.globalAlpha = 1;
}
// Portret gracza online: jego strój, wędka i kompan na tle łowiska, na którym jest
function rysujPortret(k, id) {
  const q = SIEC.inni.get(+id) || SIEC.inni.get(id); tloKarty(k, q ? strefa(q.x) : 0); prost(k, 0, 128, 300, 22, 0, '#c99560'); prost(k, 0, 134, 300, 16, 0, '#8a5f38'); if (!q) return;
  if (BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, 140, 86, 95, '#fff0c0', .35)); if (q.kompan) { k.save(); k.translate(66, 130); k.scale(1.25, 1.25); rysujKompana(k, q.kompan, 0, 0, 1, 1, false); k.restore(); }
  const st = WYGLAD.id; k.save(); k.translate(140, 130); k.scale(1.42, 1.42); WYGLAD.id = q.stroj; rysujWydre(k, 0, 0, 1, 1, false, { kat: -.95, ugiecie: 6, i: q.wedka }); WYGLAD.id = st; k.restore();
}
const obrZlec = q => q.t === 'ryba' ? `data-ryba="${q.f}"` : `data-mapa="${q.z}"`;
// Przynęty na haczyku: [kolor blasku, siła blasku, rysunek]
const RYS_PRZYNET = {
  robak: ['#ff9fa8', .3, k => { for (const [q, w] of [['#b85a68', 15], ['#f09aa4', 10]]) { k.strokeStyle = q; k.lineWidth = w; k.beginPath(); k.moveTo(-38, 14); k.bezierCurveTo(-26, -24, -8, 40, 8, 4); k.bezierCurveTo(16, -18, 32, -8, 38, -22); k.stroke(); } owal(k, 37, -25, 2, 2, '#2a1a20'); }],
  kukur: ['#ffd84f', .4, k => { for (const [x, y] of [[-24, 8], [0, -10], [22, 10]]) { wielokat(k, [[x - 12, y - 8], [x, y - 15], [x + 12, y - 8], [x + 7, y + 13], [x - 7, y + 13]], '#e0a01f'); owal(k, x - 1, y - 3, 9, 9, '#ffd84f'); owal(k, x - 4, y - 6, 3, 3, '#fff6c8'); } }],
  blysk: ['#d8f0ff', .6, k => { k.rotate(-.4); owal(k, 0, 0, 38, 14, '#7f93a4'); owal(k, -2, -3, 34, 9, '#dfeaf2'); owal(k, -12, -5, 14, 3, '#ffffff'); owal(k, 22, 0, 4, 4, '#d9452b'); }],
  pyl: ['#ffe0f4', .8, k => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + i * 1.5; owal(k, Math.cos(a) * r, Math.sin(a) * r * .7, 2 + i % 3, 2 + i % 3, ['#ffffff', '#ffd0ec', '#d8e8ff'][i % 3]); } }],
  sercel: ['#8fe0ff', .8, k => { wielokat(k, [[0, 32], [-32, -2], [-28, -22], [-12, -27], [0, -14], [12, -27], [28, -22], [32, -2]], '#6fc8f0'); wielokat(k, [[0, 32], [-32, -2], [-28, -22], [-12, -27], [0, -14]], '#b8ecff'); wielokat(k, [[-24, -8], [-20, -19], [-11, -20], [-14, -8]], '#ffffff'); }],
  zar: ['#ff7f2f', 1, k => { wielokat(k, [[-28, 12], [-22, -16], [4, -26], [27, -10], [24, 18], [-4, 27]], '#3a2028'); for (const l of [[[-20, 4], [-4, -4], [2, -20]], [[-4, -4], [12, 6], [22, -2]], [[12, 6], [2, 22]]]) lamana(k, l, '#ffb04f', 4.5); }],
  guma: ['#ff8fd0', .5, k => { owal(k, 0, 0, 29, 28, '#e05fa8'); owal(k, -3, -3, 25, 24, '#ff9fd8'); owal(k, -11, -12, 7, 5, '#ffffff', -.6); }],
  lampka: ['#e8ff7f', 1, k => { owal(k, 0, 4, 18, 23, '#8fbf3f'); owal(k, 0, 8, 13, 17, '#f4ffb0'); owal(k, -16, -12, 17, 7, '#dff4ffaa', .5); owal(k, 16, -12, 17, 7, '#dff4ffaa', -.5); owal(k, 0, -20, 10, 9, '#3a3040'); owal(k, -4, -21, 2, 2, '#fff'); owal(k, 4, -21, 2, 2, '#fff'); }],
  odlamek: ['#d88fff', .9, k => { wielokat(k, [[-6, -34], [14, -16], [18, 16], [0, 34], [-20, 12], [-17, -14]], '#8f5fd8'); wielokat(k, [[-6, -34], [0, 0], [0, 34], [-20, 12], [-17, -14]], '#d8a8ff'); wielokat(k, [[-6, -34], [14, -16], [0, 0]], '#f4dcff'); }],
  zarodnik: ['#ffd24f', 1, k => { for (let i = 0; i < 12; i++) { const a = i * .5236; lamana(k, [[0, 0], [Math.cos(a) * 34, Math.sin(a) * 34]], '#d89a1c', 3); owal(k, Math.cos(a) * 34, Math.sin(a) * 34, 4, 4, '#fff0a0'); } owal(k, 0, 0, 20, 20, '#e0a020'); owal(k, -3, -4, 14, 13, '#ffe070'); }],
  pylek: ['#a8a0ff', 1, k => { for (let i = 0; i < 40; i++) { const a = i * .42, r = 4 + i * .95; owal(k, Math.cos(a) * r, Math.sin(a) * r * .62, 1.4 + i % 3, 1.4 + i % 3, ['#ffffff', '#b8b0ff', '#8fe8ff', '#ffb8f0'][i % 4]); } owal(k, 0, 0, 7, 7, '#ffffff'); }],
};
function rysujPrzynete(k, id) {
  const p = RYS_PRZYNET[id], g = k.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#2f8f98'); g.addColorStop(1, '#0c2f48'); k.fillStyle = g; k.fillRect(0, 0, 300, 150);
  for (let i = 0; i < 8; i++) { k.globalAlpha = .4; k.strokeStyle = '#d8fbff'; k.lineWidth = 1.5; k.beginPath(); k.arc((i * 97 + 30) % 290, (i * 53 + 20) % 140, 2 + i % 3 * 2, 0, 7); k.stroke(); } k.globalAlpha = 1; if (p && BLASK.poziom) BLASK.dodaj(k, () => BLASK.swiec(k, 150, 84, 100, p[0], p[1] * .8));
  k.lineCap = k.lineJoin = 'round'; k.strokeStyle = '#eef6f8'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(150, 0); k.lineTo(150, 34); k.stroke(); k.strokeStyle = '#c8d4dc'; k.lineWidth = 5; k.beginPath(); k.arc(150, 39, 5, 0, 7); k.moveTo(150, 45); k.lineTo(150, 104); k.arc(134, 104, 16, 0, 2.9); k.lineTo(126, 100); k.stroke();
  if (p) { k.save(); k.translate(150, 84); p[2](k); k.restore(); }
}
// Karta eventu: niebo i promienie w kolorach, którymi event barwi świat
function rysujEvent(k, id) {
  const [a, b] = BLASK.NASTROJ[id] || { lowy: ['#e0483f', '#ffb06f'], wladca: ['#ffc83d', '#fff0a0'], mutacja: ['#b07fff', '#8fe8ff'], mnoznik: ['#4fd8a0', '#ffe07a'] }[id] || ['#4fc8ff', '#ffffff'], g = k.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, mieszaj(a, '#0b1430', .72)); g.addColorStop(1, mieszaj(a, '#0b1430', .3)); k.fillStyle = g; k.fillRect(0, 0, 300, 150);
  if (BLASK.poziom) BLASK.dodaj(k, () => { BLASK.swiec(k, 150, 112, 150, a, .9); for (let i = 0; i < 9; i++) { k.save(); k.translate(150, 112); k.rotate(-2.98 + i * .353); k.globalAlpha = .45; BLASK.smuga(k, 0, 200, 0, 34, b); k.restore(); } });
  owal(k, 150, 112, 25, 25, b); k.fillStyle = mieszaj(a, '#0b1430', .62); k.beginPath(); k.moveTo(0, 150); for (let x = 0; x <= 300; x += 10) k.lineTo(x, 114 + Math.sin(x * .05) * 5); k.lineTo(300, 150); k.fill(); for (let i = 0; i < 18; i++) owal(k, (i * 83 + 12) % 300, (i * 37 + 9) % 104, 1.5 + i % 3, 1.5 + i % 3, i % 2 ? b : '#ffffff');
}
function tloRuny(k) { const g = k.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#1f3550'); g.addColorStop(1, '#101a30'); k.fillStyle = g; k.fillRect(0, 0, 300, 150); }
function tloKarty(k, nr) { if (BLASK.poziom) { k.save(); k.beginPath(); k.rect(0, 0, 300, 150); k.clip(); k.translate(0, -8); k.scale(.72, .72); BLASK.pocztowka(k, nr % STREFY.length, 417, 220, 1); k.restore(); } else tlo(k, 300, 150, STREFY[0]); k.globalAlpha = 1; }
function tlo(k, w, h, s, szare) { const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, szare ? '#5e8a8c' : s.woda[0]); g.addColorStop(1, szare ? '#3c6166' : s.woda[1]); k.fillStyle = g; k.fillRect(0, 0, w, h); }
function zamknij() { if (!panel) return; if (panel === 'handel' && SIEC.handel) { zamkniety = SIEC.handel.id; SIEC.handluj('koniec'); } panel = null; $('panel').hidden = true; if (wroc && wroc.blur) wroc.blur(); zapisz(); hud(); }
function plac(n) { if (S.kasa < n) return false; S.kasa -= n; dz('kasa'); return true; }
// ---------- handel: serwer pilnuje wymiany, tu jest tylko okno ----------
const pustaOf = () => ({ kasa: 0, ryby: [], wedki: [], lodzie: [], kompani: [], stroje: [], przynety: {} });
let oferta = pustaOf();
// Nagrody z questów, bestii i Nowej Fali zostają przy właścicielu (ta sama lista jest w serwer/handel.php)
const NAGRODY_W = new Set([0, 8, 98, 99, ...FABULA.map(q => q.w), ...WYPRAWY.map(w => w.w), ...BESTIE.map(b => b.wedka), ...Object.values(FALA_WEDKI)]);
const naHandel = () => ({ wedki: S.wedki.filter(i => WEDKI[i].cena > 0 && !NAGRODY_W.has(i) && i !== S.wedka), lodzie: S.lodzie.filter(i => i && LODZIE[i].cena > 0 && i !== S.lodz), kompani: S.kompani.filter(k => KOMPANI[k].cena > 0 && k !== 'iskra' && k !== 'smoczek' && k !== S.kompan), stroje: S.stroje.filter(k => k !== 'klasyk' && STROJE[k].cena > 0 && k !== S.stroj) });
const RZECZY = { wedki: ['Wędki', i => WEDKI[i].n, 'wedka'], lodzie: ['Łodzie', i => LODZIE[i].n, 'lodz'], kompani: ['Kompani', k => KOMPANI[k].n, 'komp'], stroje: ['Stroje', k => STROJE[k].n, 'stroj'] };
const kluczR = r => [r.f, r.w, r.v, r.m, !!r.o].join('|'), nazwaR = r => (r.o ? 'Olbrzym: ' : '') + RYBA[r.f].n + (r.m ? ', ' + MUTACJE[r.m].n.toLowerCase() : '');
function pokazOferte(o, moja) {
  const l = []; if (o.kasa) l.push(`<div class="poz"><b>${kasa(o.kasa)} monet</b></div>`); const x = (k, i) => moja ? `<div class="dol">${guzik('hUsun', k + ':' + i, 'Zabierz', false, 'cicho')}</div>` : '';
  o.ryby.forEach((r, i) => l.push(`<div class="poz"><canvas width="300" height="150" data-ryba="${r.f}" data-mut="${r.m || ''}"></canvas><b>${nazwaR(r)}</b><small>${waga(r.w)}, ${kasa(r.v)} monet</small>${x('ryby', i)}</div>`));
  for (const k in RZECZY) o[k].forEach((q, i) => l.push(`<div class="poz"><canvas width="300" height="150" data-${RZECZY[k][2]}="${q}"></canvas><b>${RZECZY[k][1](q)}</b>${k === 'wedki' ? `<small>${opisPas(WEDKI[q])}</small>` : ''}${x(k, i)}</div>`));
  for (const k in o.przynety) l.push(`<div class="poz"><b>${PRZYNETY[k].n} × ${o.przynety[k]}</b>${x('przynety', k)}</div>`);
  return `<div class="siatka">${l.join('') || '<p>Na razie nic.</p>'}</div>`;
}
function oknoHandlu() {
  const h = SIEC.handel; if (!h) return '<p>Handel się skończył.</p>'; if (h.stan === 'prosba') return `<p>Czekam, aż <b>${h.kto}</b> przyjmie zaproszenie...</p>`;
  const n = naHandel(), wOf = new Set(oferta.ryby.map(kluczR)), ryby = S.siatka.map((r, i) => [r, i]).filter(([r]) => !r.z && !wOf.has(kluczR(r))).sort((a, b) => b[0].v - a[0].v).slice(0, 40), pusto = !JSON.stringify([h.dajesz, h.dostajesz]).match(/"kasa":[1-9]|\{"f"|\[("|\d)|:\d+\}\}/) && ![h.dajesz, h.dostajesz].some(o => Object.keys(o.przynety).length);
  return `<div class="handel"><section class="${h.okJa ? 'zgoda' : ''}"><h3>Ty dajesz${h.okJa ? ' (potwierdzone)' : ''}</h3>${pokazOferte(oferta, true)}</section><section class="${h.okOn ? 'zgoda' : ''}"><h3>${h.kto} daje${h.okOn ? ' (potwierdzone)' : ''}</h3>${pokazOferte(h.dostajesz)}</section></div>
    <div class="pasek"><span>${h.okJa ? 'Czekam na drugą osobę. Zmiana oferty cofa zgodę.' : h.swieza ? 'Oferta się zmieniła. Sprawdź ją.' : 'Sprawdź obie strony. Wymiany nie da się cofnąć.'}</span><div>${h.okJa ? guzik('hCofnij', 0, 'Cofnij zgodę', false, 'cicho') : guzik('hOk', 0, h.swieza ? 'Chwila...' : 'Zgadzam się', h.swieza || pusto)}${guzik('hKoniec', 0, 'Zrezygnuj', false, 'cicho')}</div></div>
    <h3>Dołóż do oferty</h3><div class="pasek"><label>Monety <input id="hKasaOf" type="number" min="0" max="${Math.floor(S.kasa)}" value="${oferta.kasa}" inputmode="numeric"></label>${guzik('hMonety', 0, 'Ustaw monety', false, 'cicho')}</div>
    ${Object.keys(RZECZY).map(k => { const l = n[k].filter(q => !oferta[k].includes(q)); return l.length ? `<b>${RZECZY[k][0]}</b><div class="chipy">${l.map(q => guzik('hDaj', k + ':' + q, RZECZY[k][1](q) + (k === 'wedki' && ulep(q) ? ' +' + ulep(q) : ''), false, 'cicho')).join('')}</div>` : ''; }).join('')}
    ${ryby.length ? `<b>Ryby</b><div class="chipy">${ryby.map(([r, i]) => guzik('hDaj', 'ryby:' + i, nazwaR(r) + ', ' + kasa(r.v), oferta.ryby.length >= 20, 'cicho')).join('')}</div>` : ''}
    ${Object.keys(S.przynety).length ? `<b>Przynęty (po 5)</b><div class="chipy">${Object.keys(S.przynety).map(k => guzik('hDaj', 'przynety:' + k, PRZYNETY[k].n + ' (' + (S.przynety[k] - (oferta.przynety[k] || 0)) + ')', S.przynety[k] <= (oferta.przynety[k] || 0), 'cicho')).join('')}</div>` : ''}
    <p>Nie ma tu rzeczy, których teraz używasz, zablokowanych ryb ani nagród z questów. Ulepszenia i runa idą razem z wędką.</p>`;
}
PANELE.handel = ['Handel', oknoHandlu];
const wyslijOferte = () => { SIEC.handluj('oferta', { oferta }).then(ok => { if (!ok && SIEC.handel) { oferta = structuredClone(SIEC.handel.dajesz); oferta.przynety = { ...oferta.przynety }; odswiezHandel(); } }); };
const AKCJE_HANDLU = {
  handluj: id => { SIEC.handluj('zapros', { gracz: +id }).then(ok => { if (ok) toast('Zaproszenie wysłane do: ' + (SIEC.inni.get(+id)?.nick || 'gracz') + '.', 'dobrze'); }); },
  hDaj: v => { const i = v.indexOf(':'), k = v.slice(0, i), q = v.slice(i + 1); if (k === 'ryby') { const r = S.siatka[+q]; if (!r || r.z || oferta.ryby.length >= 20) return; oferta.ryby.push({ f: r.f, w: r.w, v: r.v, m: r.m, o: !!r.o }); } else if (k === 'przynety') oferta.przynety[q] = Math.min(S.przynety[q] || 0, (oferta.przynety[q] || 0) + 5); else { const c = k === 'wedki' || k === 'lodzie' ? +q : q; if (!naHandel()[k].includes(c) || oferta[k].includes(c)) return; oferta[k].push(c); } wyslijOferte(); },
  hUsun: v => { const i = v.indexOf(':'), k = v.slice(0, i), q = v.slice(i + 1); if (k === 'przynety') delete oferta.przynety[q]; else oferta[k].splice(+q, 1); wyslijOferte(); },
  hMonety: () => { oferta.kasa = Math.floor(ogr(+$('hKasaOf').value || 0, 0, S.kasa)); wyslijOferte(); },
  hOk: () => { SIEC.handluj('ok', { wersja: SIEC.handel?.wersja }); }, hCofnij: () => { SIEC.handluj('cofnij'); }, hKoniec: () => { zamknij(); return true; },
};
// ---------- rynek: oferty graczy leżą na serwerze (serwer/rynek.php) ----------
let rynekD = null, rynekTab = 'oferty', rynekKat = 'wszystko', rynekWyb = null, rynekCena = '', rynekZa = '', rynekTrwa = false;
const RYNEK_KAT = { wszystko: 'Wszystko', ryby: 'Ryby', wedki: 'Wędki', lodzie: 'Łodzie', kompani: 'Kompani', stroje: 'Stroje', przynety: 'Przynęty' };
const doZamiany = () => ({ wedki: WEDKI.map((w, i) => i).filter(i => WEDKI[i].cena > 0 && !WEDKI[i].admin && !WYCOFANE[i] && !NAGRODY_W.has(i)), lodzie: LODZIE.map((l, i) => i).filter(i => i && LODZIE[i].cena > 0), kompani: Object.keys(KOMPANI).filter(k => KOMPANI[k].cena > 0 && k !== 'iskra' && k !== 'smoczek'), stroje: Object.keys(STROJE).filter(k => k !== 'klasyk' && STROJE[k].cena > 0) });
const nazwaZa = q => q.k === 'ryby' ? RYBA[q.q].n : RZECZY[q.k][1](q.q), katR = o => Object.keys(RYNEK_KAT).find(k => k !== 'wszystko' && (Array.isArray(o[k]) ? o[k].length : Object.keys(o[k] || {}).length));
const rybaZa = f => S.siatka.filter(r => r.f === f && !r.z).sort((a, b) => a.v - b.v)[0];
const stacNa = q => !q.za ? S.kasa >= q.kasa : q.za.k === 'ryby' ? !!rybaZa(q.za.q) : S[q.za.k].includes(q.za.q);
const maJuz = o => ['wedki', 'lodzie', 'kompani', 'stroje'].some(k => (o[k] || []).some(q => S[k].includes(q)));
// Oferta z rzeczą, której ta wersja gry jeszcze nie zna, jest pomijana
const znanaRzecz = (k, q) => k === 'ryby' ? !!RYBA[q] : k === 'wedki' ? !!WEDKI[q] : k === 'lodzie' ? !!LODZIE[q] : ma({ kompani: KOMPANI, stroje: STROJE, przynety: PRZYNETY }[k] || {}, q);
const znanaOferta = q => { const o = q.rzecz, k = katR(o); if (!k) return false; const e = k === 'ryby' ? o.ryby[0].f : k === 'przynety' ? Object.keys(o.przynety)[0] : o[k][0]; return znanaRzecz(k, e) && (k !== 'ryby' || !o.ryby[0].m || ma(MUTACJE, o.ryby[0].m)) && (!q.za || znanaRzecz(q.za.k, q.za.q)); };
function kartaRynku(q, dol) {
  const o = q.rzecz, k = katR(o), e = k === 'ryby' ? o.ryby[0] : k === 'przynety' ? Object.keys(o.przynety)[0] : o[k][0], ul = k === 'wedki' && o.ulep ? Object.values(o.ulep)[0] : 0;
  const obraz = k === 'ryby' ? `data-ryba="${e.f}" data-mut="${e.m || ''}"` : k === 'przynety' ? `data-przyneta="${e}"` : `data-${RZECZY[k][2]}="${e}"`;
  return `<div class="poz ${q.stan === 'sprzedane' ? 'mam' : ''}"><canvas width="300" height="150" ${obraz}></canvas><b>${k === 'ryby' ? nazwaR(e) : k === 'przynety' ? PRZYNETY[e].n + ' × ' + o.przynety[e] : RZECZY[k][1](e) + (ul ? ' +' + ul : '')}</b>${k === 'ryby' ? etykieta(RYBA[e.f].r) + `<small>${waga(e.w)}, w skupie ${kasa(e.v)} monet</small>` : k === 'wedki' ? opisPas(WEDKI[e]) : ''}<div class="cenaR">${q.za ? `<small>Chce w zamian:</small><b>${nazwaZa(q.za)}</b>` : `<b>${kasa(q.kasa)} monet</b>`}</div>${dol}</div>`;
}
function oknoRynku() {
  if (!SIEC.nick) return '<div class="wiersz"><span>Zaloguj się na ekranie startowym, żeby handlować z innymi.</span></div>';
  const tab = `<div class="chipy">${[['oferty', 'Oferty'], ['moje', 'Moje'], ['wystaw', 'Wystaw']].map(([k, n]) => guzik('rTab', k, n, rynekTab === k, 'cicho')).join('')}</div>`; if (!rynekD) return tab + '<p>Wczytuję oferty...</p>';
  if (rynekTab === 'moje') return tab + (rynekD.moje.length ? `<div class="siatka">${rynekD.moje.map(q => kartaRynku(q, `<div class="dol">${q.stan === 'sprzedane' ? guzik('rOdbierz', q.id, 'Odbierz zapłatę', rynekTrwa) : guzik('rWycofaj', q.id, 'Wycofaj', rynekTrwa, 'cicho')}</div>`)).join('')}</div>` : '<p>Nic nie wystawiasz. Otwórz „Wystaw” i wybierz rzecz.</p>');
  if (rynekTab === 'wystaw') {
    const n = naHandel(), w = rynekWyb, r = w && w.k === 'ryby' ? w.q : null, Z = doZamiany(), op = (k, q, tx) => `<option value="${k}:${q}" ${rynekZa === k + ':' + q ? 'selected' : ''}>${tx}</option>`;
    if (w) return tab + `<div class="wiersz"><b>Wystawiasz: ${r ? nazwaR(r) : w.k === 'przynety' ? PRZYNETY[w.q].n + ' × ' + w.n : RZECZY[w.k][1](w.q)}</b><label>Co chcesz dostać? <select id="rZa"><option value="">Monety</option>${Object.keys(RZECZY).map(k => `<optgroup label="${RZECZY[k][0]}">${Z[k].map(q => op(k, q, RZECZY[k][1](q))).join('')}</optgroup>`).join('')}<optgroup label="Ryby">${RYBY.filter(f => S.atlas[f.id]).map(f => op('ryby', f.id, f.n)).join('')}</optgroup></select></label>${rynekZa ? '' : `<label>Cena w monetach <input id="rCena" type="number" min="1" max="1000000000000" value="${rynekCena}" inputmode="numeric"></label>`}<div class="pasek"><span>Rzecz zniknie z twoich i poczeka na kupca. Możesz ją wycofać.</span><div>${guzik('rWystaw', 0, 'Wystaw', rynekTrwa)}${guzik('rInna', 0, 'Wybierz inną', false, 'cicho')}</div></div></div>`;
    const ryby = S.siatka.map((q, i) => [q, i]).filter(([q]) => !q.z).sort((a, b) => b[0].v - a[0].v).slice(0, 60);
    return tab + `<p>Wybierz jedną rzecz. Możesz mieć 10 ofert naraz.</p>${Object.keys(RZECZY).map(k => n[k].length ? `<b>${RZECZY[k][0]}</b><div class="chipy">${n[k].map(q => guzik('rWyb', k + ':' + q, RZECZY[k][1](q) + (k === 'wedki' && ulep(q) ? ' +' + ulep(q) : ''), false, 'cicho')).join('')}</div>` : '').join('')}${ryby.length ? `<b>Ryby</b><div class="chipy">${ryby.map(([q, i]) => guzik('rWyb', 'ryby:' + i, nazwaR(q) + ', ' + kasa(q.v), false, 'cicho')).join('')}</div>` : ''}${Object.keys(S.przynety).length ? `<b>Przynęty</b><div class="chipy">${Object.keys(S.przynety).map(k => guzik('rWyb', 'przynety:' + k, PRZYNETY[k].n + ' (' + S.przynety[k] + ')', false, 'cicho')).join('')}</div>` : ''}<p>Nie ma tu rzeczy, których teraz używasz, zablokowanych ryb ani nagród z questów. Ulepszenia i runa idą razem z wędką.</p>`;
  }
  const l = rynekD.oferty.filter(q => rynekKat === 'wszystko' || katR(q.rzecz) === rynekKat);
  return tab + `<div class="chipy">${Object.entries(RYNEK_KAT).map(([k, n]) => guzik('rKat', k, n, rynekKat === k, 'cicho')).join('')}</div>${l.length ? `<div class="siatka">${l.map(q => { const m = maJuz(q.rzecz); return kartaRynku(q, `<small>Sprzedaje: ${q.kto}</small><div class="dol">${guzik('rKup', q.id, m ? 'Już to masz' : q.za ? 'Wymień' : 'Kup', rynekTrwa || m || !stacNa(q))}</div>`); }).join('')}</div>` : '<p>Nie ma tu jeszcze żadnych ofert. Wystaw coś jako pierwszy.</p>'}`;
}
PANELE.rynek = ['Rynek', oknoRynku];
async function rynekZrob(co, d = {}) { if (rynekTrwa) return false; rynekTrwa = true; if (panel === 'rynek' && rynekD) maluj(); let o = null; try { o = await SIEC.rynek(co, d); } finally { rynekTrwa = false; } if (o) rynekD = { oferty: o.oferty.filter(znanaOferta), moje: o.moje.filter(znanaOferta) }; if (panel === 'rynek') maluj(); return !!o; }
let rynekOd = 0; // otwarty rynek odświeża się co 8 sekund, ale nie w czasie wystawiania
setInterval(() => { if (panel !== 'rynek') { rynekOd = 0; return; } if (SIEC.nick && !rynekTrwa && (!rynekD || !rynekOd || (rynekTab !== 'wystaw' && performance.now() - rynekOd > 8000))) { rynekOd = performance.now(); rynekZrob('lista'); } }, 300);
const AKCJE_RYNKU = {
  rTab: k => { rynekTab = k; rynekWyb = null; }, rKat: k => { if (Object.hasOwn(RYNEK_KAT, k)) rynekKat = k; }, rInna: () => { rynekWyb = null; },
  rWyb: v => { const i = v.indexOf(':'), k = v.slice(0, i), q = v.slice(i + 1); rynekCena = ''; rynekZa = ''; if (k === 'ryby') { const r = S.siatka[+q]; if (r && !r.z) { rynekWyb = { k, q: { f: r.f, w: r.w, v: r.v, m: r.m, o: !!r.o } }; rynekCena = Math.max(1, Math.round(r.v)); } } else if (k === 'przynety') rynekWyb = { k, q, n: S.przynety[q] }; else rynekWyb = { k, q: k === 'wedki' || k === 'lodzie' ? +q : q }; },
  rWystaw: () => { const w = rynekWyb; if (!w) return; const c = Math.floor(+$('rCena')?.value || 0), rzecz = pustaOf(), i = rynekZa.indexOf(':'), k = rynekZa.slice(0, i), q = rynekZa.slice(i + 1), za = rynekZa ? { k, q: k === 'wedki' || k === 'lodzie' ? +q : q } : null; if (!za && c < 1) { toast('Wpisz cenę.', 'zle'); return; } if (w.k === 'przynety') rzecz.przynety[w.q] = w.n; else rzecz[w.k].push(w.q); rynekCena = c || ''; rynekZrob('wystaw', { rzecz, kasa: za ? 0 : c, za }).then(ok => { if (ok) { rynekWyb = null; rynekTab = 'moje'; if (panel === 'rynek') maluj(); } }); },
  rKup: id => { const q = rynekD?.oferty.find(o => o.id === +id); if (!q || !stacNa(q)) return; const r = q.za && q.za.k === 'ryby' ? rybaZa(q.za.q) : null; rynekZrob('kup', { nr: q.id, ryba: r ? { f: r.f, w: r.w, v: r.v, m: r.m, o: !!r.o } : null }); },
  rWycofaj: id => { rynekZrob('wycofaj', { nr: +id }); }, rOdbierz: id => { rynekZrob('odbierz', { nr: +id }); },
};
$('pTresc').addEventListener('change', e => { if (e.target.id === 'rZa') { rynekZa = e.target.value; maluj(); } }); $('pTresc').addEventListener('input', e => { if (e.target.id === 'rCena') rynekCena = e.target.value; });
function odswiezHandel() { if (panel !== 'handel') return; const e = $('hKasaOf'), fokus = e && document.activeElement === e, v = e && e.value; maluj(); if (fokus) { const q = $('hKasaOf'); if (q) { q.value = v; q.focus(); } } }
// Stan handlu z serwera; null znaczy, że nic nie trwa
function stanHandlu(h) {
  const b = SIEC.handel; if (h && b && h.id === b.id && (h.wersja < b.wersja || (b.stan === 'trwa' && h.stan === 'prosba'))) return; // spóźniona odpowiedź
  if (h && h.stan === 'prosba' && !h.moja && S.bezHandlu) { SIEC.handluj('koniec', { nr: h.id }); h = null; }
  if (JSON.stringify(h) !== JSON.stringify(b)) {
    SIEC.handel = h; const p = h && h.stan === 'prosba' && !h.moja; $('hPros').hidden = !p; if (p) { $('hProsTxt').textContent = h.kto + ' chce z tobą handlować.'; if (!b || b.id !== h.id) dz('zdobycz', 0); }
    if (!h) { if (panel === 'handel') zamknij(); if (b && !swiezoPo) toast(b.stan === 'prosba' && b.moja ? b.kto + ' nie przyjmuje zaproszenia.' : 'Handel zakończony bez wymiany.'); }
    else if (h.stan === 'trwa') { if (!b || b.id !== h.id || b.stan !== 'trwa') oferta = pustaOf(); odswiezHandel(); }
  }
  swiezoPo = false; if (h && h.stan === 'trwa' && panel !== 'handel' && ['spokoj', 'czeka'].includes(R.st) && h.id !== zamkniety) { if (panel) zamknij(); otworz('handel'); }
}
let zamkniety = 0, swiezoPo = false; // swiezoPo: handel zniknął, bo się udał
// Serwer już zamienił rzeczy w zapisie konta; tu robimy to samo w grze
function poWymianie(w) {
  const d = w.dalem, m = w.dostalem; S.kasa = Math.max(0, S.kasa - d.kasa) + m.kasa;
  for (const r of d.ryby) { const i = S.siatka.findIndex(q => kluczR(q) === kluczR(r)); if (i >= 0) S.siatka.splice(i, 1); } for (const r of m.ryby) S.siatka.push({ ...r, z: false });
  for (const [k, teraz, bez] of [['wedki', 'wedka', 0], ['lodzie', 'lodz', 0], ['kompani', 'kompan', null], ['stroje', 'stroj', 'klasyk']]) { S[k] = S[k].filter(q => !d[k].includes(q)); if (d[k].includes(S[teraz])) S[teraz] = bez; for (const q of m[k]) if (!S[k].includes(q)) S[k].push(q); }
  for (const i of d.wedki) { delete S.ulep[i]; delete S.runy[i]; } for (const u of ['ulep', 'runy']) for (const i in m[u] || {}) S[u][i] = m[u][i];
  for (const k in d.przynety) { S.przynety[k] = (S.przynety[k] || 0) - d.przynety[k]; if (S.przynety[k] <= 0) { delete S.przynety[k]; if (S.przyneta === k) S.przyneta = null; } } for (const k in m.przynety) S.przynety[k] = (S.przynety[k] || 0) + m.przynety[k];
  WYGLAD.id = S.stroj; swiezoPo = true; toast('Wymiana gotowa!', 'dobrze'); dz('zdobycz', 3); osiagniecia(); hud();
}
$('hTak').onclick = () => { $('hTak').blur(); SIEC.handluj('przyjmij'); }; $('hNie').onclick = () => { $('hNie').blur(); SIEC.handluj('koniec'); };
const AKCJE = {
  foto: () => { zamknij(); foto(true); return true; },
  filtra: k => { if (Object.hasOwn(FILTRY_A, k)) filtrA = k; },
  kolejw: k => { if (Object.hasOwn(KOLEJ_W, k)) kolejW = k; },
  filtrw: k => { if (Object.hasOwn(FILTRY_W, k)) filtrW = k; },
  gotuj: k => { gotuj(k); },
  fala: () => { if (!mozeFala()) return; if (!reset) { reset = true; return; } reset = false; panel = null; $('panel').hidden = true; return nowaFala(); },
  kupnur: k => { if (Object.hasOwn(SPRZET_NUR, k) && S.nur[k] < NUR_MAX && plac(cenaNur(k))) S.nur[k]++; },
  turniej: i => startTur(+i),
  talent: k => { if (Object.hasOwn(TALENTY, k) && tal(k) < talMax() && punkty() > 0) { S.tal[k] = tal(k) + 1; dz('zdobycz', 0); } },
  talreset: () => { S.tal = {}; toast('Punkty wróciły do puli.'); },
  stroj: k => { if (S.stroje.includes(k)) WYGLAD.id = S.stroj = k; },
  kupstroj: k => { if (Object.hasOwn(STROJE, k) && !S.stroje.includes(k) && plac(STROJE[k].cena)) { S.stroje.push(k); WYGLAD.id = S.stroj = k; toast('Nowy strój: ' + STROJE[k].n + '!', 'dobrze'); } },
  ulepsz: i => { i = +i; if (!S.wedki.includes(i) || ulep(i) >= 10 || !plac(cenaUlep(i))) return; S.ulep[i] = ulep(i) + 1; toast(nazwaW(i) + '!', 'dobrze'); },
  kompan: k => { if (S.kompani.includes(k)) S.kompan = S.kompan === k ? null : k; },
  kupkompana: k => { const q = Object.hasOwn(KOMPANI, k) && KOMPANI[k]; if (!q || !q.cena || S.kompani.includes(k) || !plac(q.cena)) return; S.kompani.push(k); S.kompan = k; toast(q.n + ' idzie z tobą!', 'dobrze'); osiagniecia(); },
  zbierz: () => { const z = zysk(); if (z < 1) return; S.akwT = Date.now(); S.kasa += z; zap('akw', z); S.zarobek += z; dz('kasa'); toast('Z akwarium: ' + kasa(z) + ' monet.', 'dobrze'); },
  miejsce: () => { if (S.akwM < 12 && plac(500 * Math.pow(4, S.akwM - 4))) S.akwM++; },
  wpusc: i => { const q = S.siatka[i]; if (!q || S.akw.length >= S.akwM) return; AKCJE.zbierz(); S.akwT = Date.now(); S.siatka.splice(i, 1); S.akw.push({ ...q, z: false }); },
  wyjmij: i => { const q = S.akw[i]; if (!q) return; AKCJE.zbierz(); S.akwT = Date.now(); S.akw.splice(i, 1); S.siatka.push(q); },
  krok: i => { const w = WYPRAWY[i], q = w && stanWyp(w); if (!q || q.k >= w.kroki.length || ileWyp(w, q) < w.kroki[q.k].cel) return; const k = w.kroki[q.k]; if (k.t === 'daj' && !plac(k.cel)) return; q.k++; q.ile = 0; dz('zdobycz', 3); dodajXp(80 * (w.po + 1)); if (k.otw) toast('Odkryte tajne miejsce: ' + STREFY[k.otw].n + '! Szukaj na mapie.', 'dobrze'); if (q.k >= w.kroki.length) { if (w.w !== undefined) dajWedke(w.w); else toast('Limit perków rośnie do ' + w.perk + '! Dostajesz też ' + w.pkt + ' punktów.', 'dobrze'); osiagniecia(); } },
  rozdzial: () => { const q = krokFab(); if (!q || stanFab(q) < q.cel) return; S.kasa += q.nag; dodajXp(60 * (S.fab.i + 1)); if (q.w) dajWedke(q.w); S.fab = { i: S.fab.i + 1, ile: 0 }; dz('zdobycz', 3); toast('Rozdział ukończony: ' + kasa(q.nag) + ' monet.', 'dobrze'); osiagniecia(); },
  podroz: i => { i = +i; if (!WYSPY[i] || (i < TAJNE ? i > S.dalej : !otwarte(i))) return; S.tryb = 'lad'; S.wyspa = i; S.x = WYSPY[i].p1 - 30; S.lodzX = WYSPY[i].p1 + 60; S.kier = 1; vx = 0; kam = S.x; cienie.length = 0; ostStrefa = strefa(S.x); zamknij(); return true; },
  sprzedaj: i => { const r = S.siatka[i]; if (!r || r.z) return; S.siatka.splice(i, 1); sprzedane(r.v); },
  wszystko: () => { const v = suma(wolne()); if (!wolne().length) return; S.siatka = S.siatka.filter(r => r.z); sprzedane(v); },
  zamek: i => { const r = S.siatka[i]; if (r) r.z = !r.z; },
  kupwedke: i => { if (!wSprzedazy(WEDKI[i])) { toast('Ta wędka nie jest już w sprzedaży.', 'zle'); return; } if (!S.wedki.includes(+i) && plac(WEDKI[i].cena)) { S.wedki.push(+i); S.wedka = +i; toast('Nowa wędka: ' + WEDKI[i].n + '!', 'dobrze'); osiagniecia(); } },
  wedka: i => { if (S.wedki.includes(+i)) S.wedka = +i; },
  kup1: k => kupPrz(k, 1), kup10: k => kupPrz(k, 10),
  przyneta: k => { S.przyneta = S.przynety[k] ? k : null; },
  kuplodz: i => { if (!S.lodzie.includes(+i) && !LODZIE[i].lim && plac(LODZIE[i].cena)) { S.lodzie.push(+i); S.lodz = +i; toast('Nowa łódź: ' + LODZIE[i].n + '!', 'dobrze'); osiagniecia(); } },
  lodz: i => { if (S.lodzie.includes(+i)) S.lodz = +i; },
  runa: () => { if (plac(RUNA_CENA)) { const k = losWaga(Object.entries(RUNY).map(e => [e[0], e[1].waga])); S.runy[S.wedka] = k; toast('Wylosowano: ' + RUNY[k].n + '!', 'dobrze'); } },
  odbierz: i => { const q = S.zlecenia[i]; if (!q || q.ile < q.cel) return; S.kasa += q.nag; zap('zlec', q.nag, q.z); dodajXp(25 * (1 + q.z * .6)); S.zlecenia[i] = noweZlecenie(); dz('kasa'); toast('Nagroda: ' + kasa(q.nag) + ' monet.', 'dobrze'); },
  wymien: i => { S.zlecenia[i] = noweZlecenie(); },
  efInni: () => { S.efInni = !S.efInni; }, bezHandlu: () => { S.bezHandlu = !S.bezHandlu; }, postawWiec: () => { postawWiec(); }, gest: id => { if (!GESTY_G.includes(id)) return; zamknij(); zrobGest(id); return true; }, ...AKCJE_HANDLU, ...AKCJE_RYNKU, ukryj: () => { S.ukryj = !S.ukryj; }, jezyk: () => { zapisz(); zmienJezyk(); return true; }, wyloguj: () => { if (SIEC.wyloguj) SIEC.wyloguj(); return true; },
  kopiujZac: () => {
    const s = 'Zacięcia, wersja ' + ((document.querySelector('script[src^="gra.js"]') || {}).src || '').split('v=').pop() + ', ziemniak ' + ziemniak + '%, efekty ' + BLASK.tryb + ', ' + navigator.userAgent + '\n' + zaciecia.map(q => q.kiedy + ' ' + q.ms + ' ms, kod ' + q.kod + ' ms, ' + (q.powod ? 'powód: ' + q.powod + ', ' : '') + 'sieć ' + q.siec + ', ' + q.co).join('\n');
    // Bez https przeglądarka nie daje schowka, więc wtedy kopiujemy po staremu, przez pole tekstowe
    const stare = () => { const p = document.createElement('textarea'); p.value = s; p.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(p); p.select(); const ok = document.execCommand('copy'); p.remove(); toast(ok ? 'Skopiowane. Wklej to w wiadomości.' : 'Przeglądarka nie pozwala kopiować.', ok ? 'dobrze' : 'zle'); };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => toast('Skopiowane. Wklej to w wiadomości.', 'dobrze'), stare); else stare(); return true;
  },
  shadery: () => { SHADERY.wlacz(!SHADERY.wl); },
  blask: () => { const l = Object.keys(BLASK.TRYBY); BLASK.ustaw(l[(l.indexOf(BLASK.tryb) + 1) % l.length]); },
  obraz: () => { const l = Object.keys(OBRAZY); ustawObraz(l[(l.indexOf(obraz) + 1) % l.length]); },
  wycisz: k => { if (!ma(DZWIEKI, k)) return; S[k] = !S[k]; if (S[k] && !S.glos[k]) S.glos[k] = 50; ustawGlos(); },
  kopiuj: () => { const p = $('kod'); p.select(); const nie = () => toast('Zaznaczyłem kod. Skopiuj go skrótem Ctrl+C.'); try { navigator.clipboard.writeText(p.value).then(() => toast('Kod skopiowany.', 'dobrze'), nie); } catch { nie(); } return true; },
  wczytaj: () => { if (SIEC.nick) return; try { const d = JSON.parse(atob($('kod').value.trim())); if (!d || !Array.isArray(d.wedki)) throw 0; S = oczysc(d); poWczytaniu(); toast('Zapis wczytany.', 'dobrze'); } catch { toast('Ten kod jest niepoprawny.', 'zle'); return true; } },
  reset: () => { if (!reset) { reset = true; return; } reset = false; S = nowy(); S.bonus = true; poWczytaniu(); toast('Nowa gra. Powodzenia!'); },
};
function sprzedane(v) { S.kasa += v; S.zarobek += v; dz('kasa'); toast('Sprzedano za ' + kasa(v) + ' monet.', 'dobrze'); if (S.samouczek < 3) S.samouczek = 3; }
function kupPrz(k, n) { if (Object.hasOwn(PRZYNETY, k) && plac(PRZYNETY[k].cena * n)) { S.przynety[k] = (S.przynety[k] || 0) + n; if (!S.przyneta) S.przyneta = k; } }
// Na ekranie startowym wydra stoi obok panelu logowania, a nie za nim
function obokPanelu() { return innerWidth > 760 ? Math.max(215, Math.min(335, innerWidth / 2 - 110)) : 0; }
function poWczytaniu() { while (S.zlecenia.length < 3) S.zlecenia.push(noweZlecenie()); kam = S.x; ostStrefa = strefa(S.x); vx = 0; if (!gra) kam -= obokPanelu(); cienie.length = 0; WYGLAD.id = S.stroj; lawica = butelka = wladca = null; komX = S.x; lowy = null; gosc = 0; efekty = []; napisy = []; if (!S.akwT) S.akwT = Date.now(); passa = licznik = 0; R = { st: 'spokoj' }; }

// Suwaki głośności: działają od razu, bez przerysowania panelu
$('pTresc').addEventListener('input', e => {
  if (e.target.id === 'ziem') { ustawZiemniaka(+e.target.value); e.target.nextElementSibling.textContent = ziemniak + '%'; $('ziemN').textContent = ziemN(); return; }
  const k = e.target.dataset.gl; if (!k) return; const v = +e.target.value; S[k] = v > 0; if (v) S.glos[k] = v; ustawGlos();
  const w = e.target.parentElement; w.querySelector('output').textContent = v + '%'; w.querySelector('button').textContent = v ? 'Wycisz' : 'Włącz';
});
$('pTresc').addEventListener('change', e => { const k = e.target.dataset.gl; if (!k) return; if (k === 'dzwiek' || k === 'tik') dz(k === 'tik' ? 'tik' : 'kasa'); zapisz(); });
$('pTresc').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; dz('klik'); const { a, v } = b.dataset; if (!AKCJE[a](v)) { maluj(); const q = [...$('pTresc').querySelectorAll('button')].find(z => z.dataset.a === a && z.dataset.v === v && !z.disabled); (q || $('pX')).focus({ preventScroll: true }); } hud(); zapisz(); });
$('pKarty').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; dz('klik'); panel = b.dataset.tab; reset = false; maluj(true); $('pKarty').querySelector('[aria-pressed=true]').focus(); });
$('pX').onclick = zamknij; $('panel').addEventListener('click', e => { if (e.target === $('panel')) zamknij(); });
$('efekty').onclick = $('hPogoda').onclick = () => { dz('klik'); otworz('eventy'); };
$('cel').onclick = () => { dz('klik'); otworz($('cel').dataset.panel); };
document.querySelector('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dz('klik'); otworz(b.dataset.panel); if (!panel) b.blur(); } });
$('zOk').onclick = schowajZdobycz; $('zPusc').onclick = wypusc; $('zdobycz').addEventListener('click', e => { if (e.target === $('zdobycz')) schowajZdobycz(); });
$('bE').onclick = () => { $('bE').blur(); if (R.st !== 'nurek') uzyj(); }; $('bE').addEventListener('pointerdown', e => { if (R.st === 'nurek') { e.preventDefault(); zryw(); } });
$('start').onclick = () => { audio(); gra = true; $('tytul').hidden = true; $('hud').hidden = false; $('dotyk').hidden = !dotyk; $('start').blur(); dz('klik'); R = { st: 'spokoj', blok: t + .3 }; codzienny(); hud(); };

let dotyk = matchMedia('(pointer:coarse)').matches;
cv.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'touch' && !dotyk) { dotyk = true; $('dotyk').hidden = !gra; } e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* wskaźnik już puszczony */ } if (R.st === 'nurek') N.wsk = { x: e.clientX, y: e.clientY }; else wcisnij(); });
cv.addEventListener('pointermove', e => { if (N && N.wsk) N.wsk = { x: e.clientX, y: e.clientY }; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (N) N.wsk = null; pusc(); });
for (const [i, k] of [['bL', 'l'], ['bP', 'p']]) { $(i).addEventListener('pointerdown', e => { e.preventDefault(); klaw[k] = true; try { $(i).setPointerCapture(e.pointerId); } catch { /* jw. */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $(i).addEventListener(n, () => { klaw[k] = false; }); }
addEventListener('contextmenu', e => { if (!e.target.closest('textarea')) e.preventDefault(); });
const KIER = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'p', ArrowRight: 'p', KeyW: 'g', ArrowUp: 'g', KeyS: 'd', ArrowDown: 'd' };
// Tryb zdjęć: chowa interfejs, gra działa dalej. Zdjęcie to kopia ekranu gry z podpisem miejsca
const foto = v => { document.body.classList.toggle('foto', v); $('foto').hidden = !v; if (!v && document.activeElement) document.activeElement.blur(); };
function zdjecie() {
  rysuj(); const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = cv.width; k.height = cv.height; c.drawImage(cv, 0, 0); const r = Math.max(14, k.height * .026);
  c.font = `800 ${r}px "Baloo 2", sans-serif`; c.textAlign = 'right'; c.fillStyle = '#ffffffd8'; c.shadowColor = '#0a2f36'; c.shadowBlur = r * .4; c.fillText('Spławik, ' + tl($('hMiejsce').textContent), k.width - r, k.height - r); return new Promise(ok => k.toBlob(ok, 'image/png'));
}
$('fWroc').onclick = () => foto(false);
$('fZapisz').onclick = async () => { const b = await zdjecie(); if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `splawik-${Date.now()}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !gra || bezZapisu || e.target.closest?.('input:not([type=range])')) return;
  if (panel) { if (e.code === 'Escape') zamknij(); if (e.code === 'Tab') { const l = [...$('panel').querySelectorAll('button:not(:disabled),textarea,input')], a = l[0], z = l[l.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } return; }
  if (R.st === 'pokaz') { if (['Space', 'Enter', 'Escape', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) schowajZdobycz(); } return; }
  if (KIER[e.code]) { klaw[KIER[e.code]] = true; e.preventDefault(); }
  else if (e.code === 'Space') { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); e.preventDefault(); if (!e.repeat) wcisnij(); }
  else if (e.code === 'KeyP' && !e.repeat) foto($('foto').hidden);
  else if (e.code === 'Escape' && !$('foto').hidden) foto(false);
  else if (e.code === 'KeyE' && !e.repeat) uzyj();
  else if (/^Digit[1-9]$/.test(e.code) && !e.repeat) zrobGest(GESTY_G[e.code[5] - 1]);
});
addEventListener('keyup', e => { if (KIER[e.code]) klaw[KIER[e.code]] = false; if (e.code === 'Space') pusc(); });
addEventListener('blur', () => { klaw.l = klaw.p = klaw.g = klaw.d = false; if (N) N.wsk = null; if (R.st === 'laduj') zwin(); R.trzyma = false; });
addEventListener('pagehide', () => { if (gra) zapisz(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && gra) zapisz(); if (A) document.hidden ? A.suspend() : A.resume(); });
addEventListener('resize', rozmiar);

// Każda ryba w akwarium ma własny pas wysokości; sąsiednie numery trafiają daleko od siebie
const akwPas = i => { const n = S.akw.length; if (n < 2) return 160; let k = Math.max(1, Math.round(n * .382)); const nwd = (a, b) => b ? nwd(b, a % b) : a; while (nwd(k, n) > 1) k++; return 52 + (i * k % n) * 226 / (n - 1); };
// Karmienie to sama zabawa, bez monet: klik sypie jedzenie, a najbliższe ryby płyną je zjeść
let akwRyby = [], akwJedz = [], akwCzas = 0;
function akwRuch() {
  const n = performance.now() / 1000, d = Math.min(.05, Math.max(0, n - akwCzas)); akwCzas = n;
  for (const j of akwJedz) { j.y = Math.min(j.dno, j.y + d * 34); j.x += Math.sin(n * 2.4 + j.f) * d * 9; j.t += d; } akwJedz = akwJedz.filter(j => j.t < 25 && !j.zj); akwRyby.length = S.akw.length;
  S.akw.forEach((p, i) => {
    const a = t * (.25 + i % 4 * .06) + i * 2.4, bx = 550 + Math.sin(a) * Math.max(90, 380 - i * 12), by = akwPas(i) + Math.sin(t + i) * 10; let q = akwRyby[i]; if (!q || q.f !== p.f) q = akwRyby[i] = { f: p.f, x: bx, y: by, l: Math.cos(a) < 0, s: 0 }; q.s = Math.max(0, q.s - d);
    let cel = null, m = 520; if (!q.s) for (const j of akwJedz) { const o = Math.hypot(j.x - q.x, j.y - q.y); if (o < m) { m = o; cel = j; } }
    const X = cel ? cel.x : bx, Y = cel ? cel.y : by, o = Math.hypot(X - q.x, Y - q.y), v = Math.min(o, d * (cel ? 190 + i % 4 * 30 : 40 + o * 1.6)); if (o > .01) { q.x += (X - q.x) / o * v; q.y += (Y - q.y) / o * v; } q.l = o > 14 ? X < q.x : Math.cos(a) < 0;
    if (cel && m < 30 && !cel.zj) { cel.zj = true; q.s = 1.8; if (S.dzwiek) ton(620 + i * 40, .07, .05, 'sine'); }
  });
}
function akwDodatki(k) {
  for (const j of akwJedz) { owal(k, j.x, j.y, 4.2, 3.2, j.f % 2 ? '#e8843c' : '#c9583a'); owal(k, j.x - 1, j.y - 1, 1.3, 1, '#ffd9a0'); }
  for (const q of akwRyby) if (q && q.s > .3) { const u = 1 - (q.s - .3) / 1.5, r = 9 * Math.sin(Math.min(1, u * 1.4 + .15) * 3.14), Y = q.y - 48 - u * 26; if (r > 0) { owal(k, q.x - r * .45, Y, r * .62, r * .62, '#ff7f9f'); owal(k, q.x + r * .45, Y, r * .62, r * .62, '#ff7f9f'); wielokat(k, [[q.x - r * 1.02, Y + r * .22], [q.x + r * 1.02, Y + r * .22], [q.x, Y + r * 1.35]], '#ff7f9f'); } }
}
addEventListener('pointerdown', z => { const e = z.target; if (!e || e.id !== 'akwCv') return; const b = e.getBoundingClientRect(), x = (z.clientX - b.left) / b.width * 1100; for (let i = 0; i < 5 && akwJedz.length < 40; i++) akwJedz.push({ x: ogr(x + los(-34, 34), 20, 1080), y: los(4, 26), dno: los(328, 340), f: Math.floor(los(0, 99)), t: 0 }); if (S.dzwiek) ton(300, .08, .05, 'sine'); });
// Akwarium z pełnym światłem: skały w tle, promienie, koralowce, skrzynia i poświata rzadkich ryb
function akwLadne(k) {
  const W = 1100, H = 380, { swiec, dodaj, smuga } = BLASK, r = (a, b) => losZ(a, b), q = spokojnie ? 0 : t, piach = x => 336 + Math.sin(x * .012) * 11;
  let g = k.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3fc4cc'); g.addColorStop(.45, '#1f8796'); g.addColorStop(1, '#0d3f5c'); k.globalAlpha = 1; k.fillStyle = g; k.fillRect(0, 0, W, H);
  for (let w = 0; w < 2; w++) { k.fillStyle = w ? '#17637a' : '#1f7f90'; k.globalAlpha = .75; k.beginPath(); k.moveTo(0, H); for (let x = 0; x <= W; x += 44) k.lineTo(x, 250 + w * 38 - r(x / 44, 400 + w) * 88 - Math.sin(x * .006 + w * 2) * 32); k.lineTo(W, H); k.fill(); } k.globalAlpha = 1;
  dodaj(k, () => { for (let i = 0; i < 7; i++) { k.save(); k.translate(90 + i * 160 + Math.sin(q * .2 + i) * 26, -30); k.rotate(1.86 + Math.sin(q * .13 + i * 2) * .04); k.globalAlpha = .3 + .16 * Math.sin(q * .5 + i * 1.9); smuga(k, 0, 430, 24, 120, '#d8fff0'); k.restore(); } });
  g = k.createLinearGradient(0, 320, 0, H); g.addColorStop(0, '#ffe2b4'); g.addColorStop(1, '#c99a78'); k.fillStyle = g; k.beginPath(); k.moveTo(0, H); for (let x = 0; x <= W; x += 20) k.lineTo(x, piach(x)); k.lineTo(W, H); k.fill();
  k.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = 14 + i * 43 + r(i, 410) * 18, h = 52 + r(i, 411) * 88, o = Math.sin(q * 1.2 + i) * 10; if (x > 800 && x < 945) continue; k.strokeStyle = ['#2f8f68', '#4fb87a', '#23705f'][i % 3]; k.lineWidth = 5 + i % 3 * 2; k.beginPath(); k.moveTo(x, piach(x) + 8); k.quadraticCurveTo(x - o, piach(x) - h * .5, x + o, piach(x) - h); k.stroke(); }
  for (let i = 0; i < 9; i++) { const x = 70 + i * 122 + r(i, 412) * 34, y = piach(x) + 6, kol = ['#ff7f9f', '#ffb45f', '#b88fff', '#5fe0c8'][i % 4], s = .8 + r(i, 413) * .5; if (x > 780 && x < 960) continue; k.strokeStyle = kol; k.lineWidth = 8 * s; for (const [a, h] of [[-24, 38], [-9, 60], [9, 52], [25, 34]]) { k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + a * .3 * s, y - h * .6 * s, x + a * s, y - h * s); k.stroke(); } dodaj(k, () => { for (const [a, h] of [[-24, 38], [-9, 60], [9, 52], [25, 34]]) swiec(k, x + a * s, y - h * s, 17 * s, kol, .55 + .3 * Math.sin(q * 1.6 + i + a)); }); }
  const zl = .7 + .3 * Math.sin(q * 1.4); prost(k, 830, 290, 88, 56, 6, '#8a5230'); prost(k, 830, 306, 88, 5, 0, '#ffc83d'); prost(k, 826, 262, 96, 24, 10, '#b87844'); k.fillStyle = '#ffe07a'; k.fillRect(836, 285, 76, 6); prost(k, 866, 296, 16, 19, 3, '#ffc83d'); dodaj(k, () => { swiec(k, 874, 287, 92, '#ffc84f', zl * .8, 44); for (let i = 0; i < 6; i++) { const u = (q * .22 + i * .17) % 1; swiec(k, 842 + i * 13 + Math.sin(q + i) * 6, 284 - u * 66, 9, '#ffe9a0', Math.sin(u * 3.14)); } });
  S.akw.forEach((p, i) => { const f = RYBA[p.f]; if (!f) return; const { x, y, l } = akwRyby[i], d = p.o ? 150 : 108; if (f.r > 2 || f.bestia || p.m) dodaj(k, () => swiec(k, x, y, d * (.78 + .06 * Math.sin(q * 2 + i)), f.bestia ? '#ffc83d' : p.m && MUTACJE[p.m] ? '#c8a0ff' : RZADKOSCI[f.r].k, .45)); rysujRybe(k, f, x, y, d, t + i, { mut: p.m, lustro: l }); }); akwDodatki(k);
  if (BLASK.poziom > 1 && !spokojnie) { const q2 = SHADERY.woda(W / 3, H / 3, t, 0, 1, ['#e8fff0', '#fff0c0', '#9fe8ff']); if (q2) dodaj(k, () => { k.globalAlpha = .34; k.drawImage(q2, 0, 0, W, H); k.globalAlpha = 1; }); }
  for (let i = 0; i < 18; i++) { const u = (q * .16 + i * .19) % 1, x = 120 + (i % 4) * 280 + Math.sin(q * 2 + i) * 9, y = 340 - u * 330, z = 3 + i % 4 * 2; k.globalAlpha = .6 * (1 - u); k.strokeStyle = '#ffffff'; k.lineWidth = 1.8; k.beginPath(); k.arc(x, y, z, 0, 7); k.stroke(); owal(k, x - z * .35, y - z * .35, z * .25, z * .25, '#ffffff'); } k.globalAlpha = 1;
  dodaj(k, () => { for (let i = 0; i < 22; i++) swiec(k, (r(i, 415) * W + Math.sin(q * .3 + i) * 30), r(i, 416) * 320, 6 + r(i, 417) * 6, i % 2 ? '#bffcff' : '#ffe9b0', Math.max(0, Math.sin(q * (.6 + r(i, 418)) + i * 2)) * .7); });
  g = k.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, '#ffffffa0'); g.addColorStop(1, '#ffffff00'); k.fillStyle = g; k.fillRect(0, 0, W, 26);
}
function akwObraz() {
  const e = $('akwCv'); if (!e) return; const k = e.getContext('2d'); akwRuch(); if (BLASK.poziom) return akwLadne(k); tlo(k, 1100, 380, STREFY[1]);
  k.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { k.globalAlpha = .07; k.beginPath(); k.moveTo(i * 240, 0); k.lineTo(i * 240 + 70, 0); k.lineTo(i * 240 - 70, 380); k.lineTo(i * 240 - 190, 380); k.fill(); } k.globalAlpha = 1;
  k.fillStyle = '#f0c9a0'; k.beginPath(); k.moveTo(0, 380); for (let x = 0; x <= 1100; x += 20) k.lineTo(x, 338 + Math.sin(x * .012) * 11); k.lineTo(1100, 380); k.fill(); k.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = 25 + i * 70, q = Math.sin(t * 1.3 + i) * 9; k.strokeStyle = ['#3f8a5a', '#2c7058', '#ff7d66'][i % 3]; k.lineWidth = 9; k.beginPath(); k.moveTo(x, 346); k.quadraticCurveTo(x - q, 300, x + q, 264 - i * 17 % 40); k.stroke(); }
  prost(k, 830, 286, 88, 58, 6, '#a4683a'); prost(k, 826, 270, 96, 26, 10, '#c98951'); prost(k, 866, 284, 16, 20, 3, '#ffc83d');
  S.akw.forEach((q, i) => { const f = RYBA[q.f], r = akwRyby[i]; if (f) rysujRybe(k, f, r.x, r.y, q.o ? 150 : 108, t + i, { mut: q.m, lustro: r.l }); }); akwDodatki(k);
  for (let i = 0; i < 14; i++) { const u = (t * .16 + i * .19) % 1; k.globalAlpha = .5 * (1 - u); k.strokeStyle = '#fff'; k.lineWidth = 2; k.beginPath(); k.arc(120 + (i % 3) * 370 + Math.sin(t * 2 + i) * 9, 340 - u * 330, 3 + i % 4 * 2, 0, 7); k.stroke(); } k.globalAlpha = 1;
}
// Prezent raz na dzień kalendarzowy; seria rośnie, gdy grasz dzień po dniu
function codzienny() {
  const nz = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), d = new Date(zegar() * 1000), dzis = nz(d); if (S.dzien >= dzis) return; // dzień według zegara serwera, żeby zły zegar w komputerze nie psuł zapisu
  d.setDate(d.getDate() - 1); S.seriaD = S.dzien === nz(d) ? S.seriaD + 1 : 1; S.dzien = dzis; const v = Math.round(STREFY[S.dalej].baza * 8 * Math.min(7, S.seriaD)); S.kasa += v; S.przynety.robak = (S.przynety.robak || 0) + 5; if (!S.przyneta) S.przyneta = 'robak';
  toast('Prezent dnia ' + S.seriaD + ': ' + kasa(v) + ' monet i 5 robaków!', 'dobrze'); zapisz();
}
let ost = 0, hudT = 0;
// Pokazuje innych 1,5 s później, za to płynnie: idą równo między zapamiętanymi miejscami
// Innych pokazujemy z opóźnieniem. Gdy serwer się zacina, opóźnienie powoli rośnie, zamiast zatrzymywać łodzie.
let opoz = 1500, opozCel = 1500;
function ruchInnego(q, kiedy) {
  const l = q.slad; while (l.length > 2 && l[1].t <= kiedy) l.shift(); const a = l[0], b = l[1]; if (!b || kiedy <= a.t) { q.px = a.x; q.idzie = false; return; }
  if (Math.abs(b.x - a.x) > 1200) { q.px = kiedy >= b.t ? b.x : a.x; q.idzie = false; return; } // szybka podróż
  const u = Math.min(1, (kiedy - a.t) / (b.t - a.t)); q.px = lerp(a.x, b.x, u); q.idzie = u < 1 && Math.abs(b.x - a.x) > 3; if (q.idzie) q.kier = Math.sign(b.x - a.x);
}
// Zacięcia: przerwy między klatkami od 0,25 s. „Kod” to czas naszej pracy w poprzedniej klatce, reszta to przeglądarka albo komputer.
const zaciecia = []; let kodMs = 0, widac = 0;
document.addEventListener('visibilitychange', () => { widac = performance.now(); });
// Najdłuższa praca gry między dwiema klatkami; po ścince mówi, co ją zrobiło
let praca = { ms: 0, co: '' };
function mierz(co, f) { const a = performance.now(); try { return f(); } finally { const q = performance.now() - a; if (q > praca.ms) praca = { ms: q, co }; } }
const POWODY = { swiat: 'ruch świata', obraz: 'rysowanie', napisy: 'napisy na ekranie', serwer: 'dane z serwera', zapis: 'zapis gry' };
function powodScinki(ms) { return praca.ms > ms * .4 ? POWODY[praca.co] : malMs > ms * .4 ? 'okno gry' : 'przeglądarka, poza kodem gry'; }
function klatka(ms) {
  const kl0 = performance.now(); if (gra && !document.hidden && ms - ost > 250 && ost > widac + 1000) { zaciecia.push({ kiedy: new Date().toLocaleTimeString('pl'), ms: Math.round(ms - ost), kod: Math.round(Math.max(kodMs, malMs)), powod: powodScinki(ms - ost) + ' (' + Math.round(praca.ms) + ' ms)', siec: SIEC.robi || '-', co: [panel || R.st, 'łowisko ' + strefa(S.x), pogoda, 'eventy ' + wydL.length, 'gracze ' + SIEC.inni.size].join(', ') }); if (zaciecia.length > 50) zaciecia.shift(); if (ms - ost > 1000) toast('Ścinka ' + ((ms - ost) / 1000).toFixed(1).replace('.', ',') + ' s. Powód: ' + powodScinki(ms - ost) + '.', 'zle', 12000); }
  malMs = 0; praca = { ms: 0, co: '' }; requestAnimationFrame(klatka); const dt = Math.min(.05, (ms - ost) / 1000 || 0); pilnujPlynnosci(ms - ost); ost = ms; t += dt;
  opozCel = Math.max(1500, opozCel - dt * 40); opoz += ogr(opozCel - opoz, -dt * 150, dt * 350); for (const q of SIEC.inni.values()) if (!q.pas) ruchInnego(q, performance.now() - opoz);
  for (const q of SIEC.inni.values()) if (q.pas) { const k = q.pas === SIEC.ja ? { px: S.x } : SIEC.inni.get(q.pas); q.px = k ? k.px + miejsceNr(q.pas, q.id) : q.x; }
  if (!panel && R.st !== 'pokaz' && !bezZapisu) mierz('swiat', () => krok(dt)); muzyka(t); tloPogody(); mierz('obraz', rysuj);
  if (panel === 'akwarium') akwObraz();
  if (R.st === 'pokaz') { ruchEfektow(dt); if (performance.now() < R.od) { swiatCzastek(dt); trzes = Math.max(0, trzes - dt * 2.2); } else if ($('zdobycz').hidden) { $('zdobycz').hidden = false; dz('zdobycz', R.wladca ? 5 : R.f.r); } }
  if (R.st === 'pokaz' && !$('zdobycz').hidden) { const k = $('zRyba').getContext('2d'), s = STREFY[R.f.z]; if (BLASK.poziom) BLASK.karta(k, t, R.f.r, R.wladca ? '#ffc83d' : RZADKOSCI[R.f.r].k, s.woda, R.wladca); else tlo(k, 840, 440, s); if (!BLASK.poziom) for (let i = 0; i < 12; i++) { k.save(); k.translate(420, 220); k.rotate(i * .5236 + (spokojnie ? 0 : t * .12)); k.globalAlpha = .16; wielokat(k, [[0, 0], [600, -62], [600, 62]], RZADKOSCI[R.f.r].k); k.restore(); } rysujRybe(k, R.f, 420, 225, 440, t * .6, { mut: R.mut }); }
  if (gra && (hudT -= dt) <= 0 || R.st !== ostHud) { hudT = .15; ostHud = R.st; mierz('napisy', hud); }
  kodMs = performance.now() - kl0;
}
// Zwrot za wycofane wędki w grze bez konta; na kontach robi to serwer (wycofaj() w serwer/swiat.php)
function zwrotGoscia(z) {
  for (const i in WYCOFANE) if (Array.isArray(z?.wedki) && z.wedki.includes(+i)) { const w = WYCOFANE[i]; let v = w.cena + w.prezent; for (let n = 0; n < Math.min(10, +z.ulep?.[i] || 0); n++) v += zaokr(w.cena * .12 * Math.pow(1.45, n)); S.kasa += v; zapisz(); toast('Wędka ' + WEDKI[i].n + ' znika z gry. Zwrot i prezent: ' + kasa(v) + ' monet.', 'dobrze', 9000); }
}
function start(d) {
  let z = d && d.S; if (!z) try { z = JSON.parse(localStorage.getItem(KLUCZ)); } catch { z = null; }
  S = oczysc(z); poWczytaniu(); zwrotGoscia(z); if (z && !S.bonus) { S.kasa += 5000; S.bonus = true; zapisz(); toast('Prezent: 5000 monet!', 'dobrze'); } if (z) $('start').textContent = 'Płyń dalej'; rozmiar(); requestAnimationFrame(klatka);
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S })); if (hot && hot.ready) hot.ready(start); else { ustawZiemniaka(ziemniak); start((hot && hot.data) || {}); }

// ---------- połączenie z serwerem (używa tego siec.js) ----------
const ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), calk = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
// Rozdaje jedną rzecz albo wszystkie z danego rodzaju ('*'); zwraca nazwę do pokazania
const RODZAJE = {
  wedka: [() => WEDKI.map((w, i) => i).filter(i => !WYCOFANE[i] && !WEDKI[i].admin), i => { if (!S.wedki.includes(i)) S.wedki.push(i); }, i => 'wędka ' + WEDKI[i].n, 'wszystkie wędki'],
  lodz: [() => LODZIE.map((l, i) => i), i => { if (!S.lodzie.includes(i)) S.lodzie.push(i); }, i => 'łódź ' + LODZIE[i].n, 'wszystkie łodzie'],
  kompan: [() => Object.keys(KOMPANI), k => { if (!S.kompani.includes(k)) S.kompani.push(k); S.kompan = S.kompan || k; }, k => 'kompan ' + KOMPANI[k].n, 'wszyscy kompani'],
  stroj: [() => Object.keys(STROJE), k => { if (!S.stroje.includes(k)) S.stroje.push(k); }, k => 'strój ' + STROJE[k].n, 'wszystkie stroje'],
  // Zwykłe łowiska otwierają się po kolei, więc mapa otwiera też wszystkie bliższe
  mapa: [() => STREFY.map((s, i) => i), i => { if (i < TAJNE) S.dalej = Math.max(S.dalej, i); else if (!S.mapy.includes(i)) S.mapy.push(i); }, i => 'mapa ' + STREFY[i].n + '. Popłyniesz tam z Mapy', 'wszystkie mapy'],
  znaczki: [() => ZNACZKI.map((q, i) => i), i => { if (!S.znaczki.includes(i)) S.znaczki.push(i); }, i => 'znaczek: ' + ZNACZKI[i][0], 'wszystkie znaczki do albumu'],
  zwierzaki: [() => Object.keys(ALBUM_ZW), k => { if (!S.glask.includes(k)) S.glask.push(k); }, k => 'zwierzak w albumie: ' + ALBUM_ZW[k][0], 'wszystkie zwierzaki do albumu'],
  zguby: [() => ZGUBY.map((q, i) => i), i => { if (!S.zguby.includes(i)) S.zguby.push(i); }, i => 'zguba: ' + ZGUBY[i][0], 'wszystkie zguby do gabloty'],
  listy: [() => LISTY.map((q, i) => i), i => { if (!S.listy.includes(i)) S.listy.push(i); }, i => 'list z butelki: ' + LISTY[i][0], 'wszystkie listy z butelek'],
  relikt: [() => RELIKTY.map((q, i) => i), i => { if (!S.relikty.includes(i)) S.relikty.push(i); }, i => 'relikt ' + RELIKTY[i][0], 'wszystkie relikty'],
  puchar: [() => PUCHARY.map((q, i) => i), i => { S.med[i] = (S.med[i] || 0) + 1; }, i => PUCHARY[i].n, 'wszystkie puchary'],
  nurkowanie: [() => Object.keys(SPRZET_NUR), k => { S.nur[k] = NUR_MAX; }, k => SPRZET_NUR[k].n + ' na najwyższym poziomie', 'cały sprzęt do nurkowania'],
  perk: [() => Object.keys(TALENTY), (k, n) => { const ile = Math.min(n, talMax() - tal(k)); if (ile > 0) { S.perkiX += ile; S.tal[k] = tal(k) + ile; } }, k => 'perk ' + TALENTY[k].n, 'wszystkie perki'],
  wyprawa: [() => WYPRAWY.map(w => w.id), k => { const w = WYPRAWY.find(q => q.id === k); S.wyp[k] = { k: w.kroki.length, ile: 0 }; if (WEDKI[w.w] && !S.wedki.includes(w.w)) S.wedki.push(w.w); }, k => 'ukończona wyprawa ' + WYPRAWY.find(q => q.id === k).n, 'wszystkie wyprawy ukończone'],
  // Indeks: ryby w Atlasie i mutacje w Kolekcji
  atlas: [() => RYBY.map(f => f.id), k => { S.atlas[k] = S.atlas[k] || { n: 1, w: RYBA[k].kg[0] }; if (Object.keys(S.atlas).length === RYBY.length && !S.wedki.includes(8)) S.wedki.push(8); }, k => RYBA[k].n + ' w Atlasie', 'cały Atlas ryb'],
  muty: [() => Object.keys(MUTACJE), k => { S.muty[k] = S.muty[k] || 1; }, k => 'mutacja ' + MUTACJE[k].n + ' w Kolekcji', 'wszystkie mutacje w Kolekcji'],
  przyneta: [() => Object.keys(PRZYNETY), (k, n) => { S.przynety[k] = Math.min(1e6, (S.przynety[k] || 0) + n); S.przyneta = S.przyneta || k; }, (k, n) => PRZYNETY[k].n + ' × ' + n, 'wszystkie przynęty'],
  ryba: [() => Object.keys(RYBA), (k, n, d) => { const f = RYBA[k], m = ma(MUTACJE, d.m) ? d.m : null, w = d.o ? f.kg[1] * 1.2 : los(f.kg[0], f.kg[1]), zwykla = RYBY.includes(f), v = zwykla ? wartosc(f, w, m, !!d.o) : Math.round((f.bestia ? BESTIA_CENA : wladcaCena(f.z)) * (m ? MUTACJE[m].x : 1)); zap('r', 0, k, w, v, m, !!d.o, 'dar', { i: S.wedka, k: S.kompan, d: [S.danie && S.danie.id], e: wydL.map(q => q.id) }); S.siatka.push({ f: k, w, v, m, o: !!d.o, z: !zwykla || f.r > 4 }); if (zwykla) { const y = S.atlas[k]; S.atlas[k] = { n: (y ? y.n : 0) + 1, w: Math.max(w, y ? y.w : 0) }; } if (m) S.muty[m] = (S.muty[m] || 0) + 1; }, (k, n, d) => RYBA[k].n + (ma(MUTACJE, d.m) ? ', ' + MUTACJE[d.m].n : '') + ' w siatce', 'po jednej z każdej ryby'],
};
function rozdaj(typ, co, n = 1, d = {}) {
  const [lista, daj, opis, wsz] = RODZAJE[typ], l = lista(); if (co === '*') { for (const q of l) daj(q, n, d); return wsz; } if (!l.includes(co) && !(typ === 'wedka' && WEDKI[co]?.admin)) return ''; daj(co, n, d); return opis(co, n, d);
}
// Kończy rozdziały fabuły razem z nagrodami i oddaje, ile się udało
function skonczFabule(ile) { let n = 0; for (let q; n < ile && (q = krokFab()); n++) { S.kasa += q.nag; dodajXp(60 * (S.fab.i + 1)); if (q.w) dajWedke(q.w); S.fab = { i: S.fab.i + 1, ile: 0 }; } return n; }
function dar(p) {
  if (S.prez.includes(p.id)) return; const d = p.dane || {}; let co = '';
  switch (p.typ) {
    case 'kasa': S.kasa += calk(d.n, 1e12); co = kasa(calk(d.n, 1e12)) + ' monet' + (typeof d.za === 'string' ? '. ' + d.za : ''); break;
    case 'xp': dodajXp(calk(d.n, 1e9)); co = kasa(calk(d.n, 1e9)) + ' doświadczenia'; break;
    case 'poziom': S.poz = Math.min(999, S.poz + calk(d.n, 998)); co = 'poziomy: ' + calk(d.n, 998); break;
    case 'perki': S.perkiX = Math.min(99999, S.perkiX + calk(d.n, 9999)); co = 'punkty perków: ' + calk(d.n, 9999); break;
    case 'nastepna': { const f = RYBY.find(q => q.id === d.f); if (f) { S.nast.push({ f: f.id, m: ma(MUTACJE, d.m) ? d.m : null, o: !!d.o }); co = 'coś dużego krąży przy twoim spławiku. Zarzuć wędkę!'; } break; }
    case 'runa': if (ma(RUNY, d.id)) { const l = d.w === '*' ? S.wedki : S.wedki.filter(i => i === (Number.isInteger(d.w) ? d.w : S.wedka)); for (const i of l) S.runy[i] = d.id; if (l.length) co = RUNY[d.id].n + (d.w === '*' ? ' na wszystkich twoich wędkach' : ' na wędce ' + WEDKI[l[0]].n); } break;
    case 'ulepszenie': { const l = d.wsz ? S.wedki : [S.wedka]; for (const i of l) S.ulep[i] = Math.min(10, ulep(i) + calk(d.n, 10)); co = d.wsz ? 'ulepszone wszystkie twoje wędki' : 'ulepszona wędka: ' + nazwaW(S.wedka); break; }
    case 'danie': if (ma(DANIA, d.id)) { S.danie = { id: d.id, t: DANIA[d.id].czas * (1 + tal('kucharz') * .1) }; co = DANIA[d.id].n + ': ' + DANIA[d.id].b; } break;
    case 'akwarium': S.akwM = Math.min(12, S.akwM + calk(d.n, 8)); co = 'miejsca w akwarium: ' + S.akwM; break;
    case 'fala': S.fala = Math.min(999, S.fala + calk(d.n, 100)); for (const k in FALA_WEDKI) if (S.fala >= +k && !S.wedki.includes(FALA_WEDKI[k])) S.wedki.push(FALA_WEDKI[k]); co = 'bonusy fali: ' + S.fala; break;
    case 'fabula': { const n = skonczFabule(d.wsz ? 999 : calk(d.n, 99)); co = n ? (krokFab() ? 'ukończone rozdziały fabuły: ' + n : 'cała fabuła ukończona') : 'fabuła była już ukończona'; break; }
    case 'skarb': { const l = STREFY.map((q, i) => i).filter(i => i < TAJNE ? i <= S.dalej : S.mapy.includes(i)); S.skarb = { nr: 2e9 + p.id, z: l.reduce((a, i) => STREFY[i].baza > STREFY[a].baza ? i : a, 0) }; co = 'mapę skarbu. Płyń do złotej boi: ' + STREFY[S.skarb.z].n; break; }
    case 'zlecenia': for (const q of S.zlecenia) q.ile = q.cel; co = 'wszystkie zlecenia gotowe. Odbierz nagrody w Zadaniach!'; break;
    case 'komplet': skonczFabule(999); for (const k of ['atlas', 'muty', 'wyprawa', 'mapa', 'wedka', 'lodz', 'kompan', 'stroj', 'relikt', 'puchar', 'nurkowanie', 'listy', 'zguby', 'zwierzaki', 'znaczki']) rozdaj(k, '*'); rozdaj('perk', '*', 15); rozdaj('przyneta', '*', 100); S.akwM = 12; for (const i of S.wedki) S.ulep[i] = 10; co = 'WSZYSTKO, co jest w grze!'; break;
    default: if (ma(RODZAJE, p.typ)) co = rozdaj(p.typ, d.id ?? d.i ?? d.f, p.typ === 'przyneta' ? calk(d.n, 1e4) : Math.max(1, calk(d.n, 15)), d);
  }
  S.prez.push(p.id); if (S.prez.length > 400) S.prez.splice(0, S.prez.length - 400); if (co) { toast('Prezent: ' + co, 'dobrze'); dz('zdobycz', 3); } osiagniecia(); hud();
}
let pogSerw = null, ogloszony = 0;
// Bestie i władcy, których ktoś już złowił: znikają u wszystkich poza tymi, którzy już je holują
const widziane = new Set();
function zlapane(l) {
  for (const e of l) {
    const n = (e.typ === 'lowy' ? RYBA[e.co] : WLADCY[e.z])?.n; if (!n || e.kto === SIEC.ja) continue;
    const moj = R.wl === 'bestia' ? lowy?.serw : R.wl !== undefined ? wladca?.serw : 0; if (moj === e.id && !R.boss) R.wl = undefined; // kto już holuje, walczy dalej; reszcie weźmie zwykła ryba
    if (!widziane.has(e.id)) { widziane.add(e.id); if (e.temu < 15 && gra) toast(e.nick + ' wyławia: ' + n + '!' + (R.boss && R.serw === e.id ? ' Holuj dalej, twoja sztuka też się liczy.' : ''), R.boss && R.serw === e.id ? 'dobrze' : 'zle', 5000); }
  }
}
function eventySerwera(l) {
  const po = typ => l.filter(e => e.typ === typ), mn = SIEC.mn, suma = (k, min) => po('mnoznik').reduce((a, e) => a * Math.max(min, Math.min(100, +e.dane[k] || 1)), 1);
  mn.cena = suma('cena', 1); mn.xp = suma('xp', 1); mn.tempo = Math.min(20, suma('tempo', 1)); mn.szcz = po('mnoznik').reduce((a, e) => a + Math.max(0, Math.min(1000, +e.dane.szcz || 0)), 0); if (mn.szcz > 0 && mn.szcz !== mn.bylo && gra) { toast('Szczęście +' + kasa(Math.round(mn.szcz * 100)) + ' dla wszystkich!', 'dobrze', 6000); dz('zdobycz', 3); } mn.bylo = mn.szcz; mn.mut = po('mutacja').filter(e => ma(MUTACJE, e.dane.m)).map(e => ({ m: e.dane.m, szansa: +e.dane.szansa || 0 }));
  SIEC.lista = l; const trwa = po('wydarzenie').filter(e => ma(WYDARZENIA, e.dane.id));
  for (const e of trwa) { let q = wydL.find(w => w.serw === e.id); if (!q) { q = zacznijWyd(e.dane.id); q.serw = e.id; } q.t = e.zostalo; } for (const q of wydL) if (q.serw && !trwa.some(e => e.id === q.serw)) q.t = Math.min(q.t, 1.5);
  const p = po('pogoda').find(e => ma(POGODY, e.dane.id)); if (p) { if (pogoda !== p.dane.id && !STREFY[strefa(S.x)].pog) { pogoda = p.dane.id; if (pogSerw !== p.id) toast('Zmiana pogody: ' + POGODY[pogoda].n.toLowerCase() + '.'); } nastPog = Math.max(nastPog, 15); pogSerw = p.id; }
  // Kilka bestii naraz: liczy się ta na łowisku gracza
  const wolne = !R.boss && R.wl === undefined, bestie = SIEC.bestie = po('lowy').filter(e => !S.prez.includes(-e.id) && STREFY[e.dane.z]), b = bestie.find(e => e.dane.z === strefa(S.x) && e.id === lowy?.serw) || bestie.find(e => e.dane.z === strefa(S.x)) || bestie.find(e => e.id === lowy?.serw) || bestie[0]; if (b) { if (wolne && (!lowy || lowy.serw !== b.id) && STREFY[b.dane.z]) { if (zacznijLowy(b.dane.id, b.dane.z, b.id)) lowy.serw = b.id; } if (lowy && lowy.serw === b.id) lowy.t = b.zostalo; } else if (lowy && lowy.serw && wolne) lowy = null;
  // Władcy: na każdym łowisku ten sam dla wszystkich; złowiony znika u każdego
  SIEC.wladcy = po('wladca').filter(e => STREFY[e.dane.z] && !S.prez.includes(-e.id)); if (wolne) { const w = SIEC.wladcy.find(e => e.dane.z === strefa(S.x)); if (!w) { if (wladca?.serw) wladca = null; } else if (wladca?.serw !== w.id) { const x = miejsceW(w.dane.z, w.id, 160); if (x) { wladca = { x, z: w.dane.z, t: w.zostalo, serw: w.id }; if (ogloszony !== w.id) { ogloszony = w.id; wstrzas(.6); if (S.dzwiek) ton(58, 1.4, .2, 'sawtooth', 0, 40); toast('Władca jest na tym łowisku! Płyń za strzałką i zarzuć obok wielkiego cienia.', 'zle'); } } } else wladca.t = w.zostalo; }
}
// defineProperties, bo Object.assign zamroziłby gettery S i gra na wartościach z chwili startu
Object.defineProperties(SIEC, Object.getOwnPropertyDescriptors({
  // Los ryby, która jest jeszcze na haczyku, musi poczekać na serwerze
  get losGotowe() { return R.st === 'hol' && R.los ? R.los - 1 : SIEC.losDo; },
  // Ryba na haczyku: jej los i zużyta już przynęta
  get hol() { return R.st === 'hol' && R.los ? [R.los, R.okol.p, R.okol.i, R.okol.k] : null; },
  nowyPolow, nowyTurg, dar, stanHandlu, poWymianie, zlapane, eventy: eventySerwera, toast, get gra() { return gra; }, get S() { return S; },
  stan: () => ({ pacz: S.poczta.p ? zegar() - S.poczta.p.t <= POCZTA.ekspres ? 2 : 1 : 0, gest: gest(), wiec: S.wiec.map(q => q.x), x: S.x, kier: S.kier, tryb: S.tryb, wyspa: S.wyspa, lodz: S.lodz, wedka: S.wedka, stroj: S.stroj, kompan: S.kompan || '', st: R.st, hx: ['czeka', 'branie', 'hol'].includes(R.st) ? R.x + (R.st === 'hol' ? (R.ryba - .5) * 90 : 0) : undefined, pas: gosc, poz: S.poz, moc: R.st === 'hol' ? R.przysp || 1 : 1, disco: R.st === 'hol' ? Math.floor(R.disco || 0) : 0, ef: mojeEf.filter(q => performance.now() - q[3] < 3000).map(q => q.slice(0, 3)) }),
  przyjmij(l) { const zyja = new Set(); for (const q of l) { if (!Number.isFinite(q.x)) continue; zyja.add(q.id); const o = SIEC.inni.get(q.id), teraz = performance.now(), wd = WEDKI[q.wedka] || WEDKI[0], pok = o ? o.pok.filter(e => teraz - e.od < e.T * 1000) : []; let ost = o ? o.ostEf : 0;
    for (const [n, id, los] of q.ef || []) if (n > ost) { ost = n; if (o && ma(POKAZY, id) && RYSUJ_POKAZ[id]) { const T = POKAZY[id].T, v = (wd.pas || []).find(p => p[0] === id)?.[1] || 3; pok.push({ id, los: los % 4, s: Math.random(), od: teraz, T: typeof T === 'function' ? T(v) : T || 1 }); } }
    if (q.pas === SIEC.ja && (!o || o.pas !== SIEC.ja)) toast(q.nick + ' wsiada do twojej łodzi.', 'dobrze');
    // Czas próbki liczymy od chwili, gdy serwer dostał pozycję. Wejście na ląd albo do łodzi to przeskok.
    const slad = o && !(o.tryb !== q.tryb && Math.abs(o.px - q.x) > 250) ? o.slad : [], tp = teraz - Math.max(0, Math.min(8, +q.wiek || 0)) * 1000, os = slad[slad.length - 1]; if (!os || tp - os.t > 200) { if (os && tp - os.t > 6000) slad.push({ t: tp - 750, x: os.x }); slad.push({ t: tp, x: q.x }); if (os && tp - os.t < 6000) opozCel = Math.max(opozCel, Math.min(4500, tp - os.t + 500)); if (slad.length > 16) slad.shift(); }
    SIEC.inni.set(q.id, { ...q, slad, idzie: !!(o && o.idzie), kier: o && o.idzie ? o.kier : q.kier, pok: pok.slice(-5), ostEf: ost, moc: +q.moc || 1, hx: q.hx ?? null, gest: ma(GESTY, q.gest) ? q.gest : '', nick: String(q.nick), px: o ? o.px : q.x, lodz: LODZIE[q.lodz] ? q.lodz : 0, wedka: WEDKI[q.wedka] ? q.wedka : 0, stroj: ma(STROJE, q.stroj) ? q.stroj : 'klasyk', kompan: ma(KOMPANI, q.kompan) ? q.kompan : null }); } for (const id of SIEC.inni.keys()) if (!zyja.has(id)) SIEC.inni.delete(id); },
  // Podmienia zapis na zapis konta. Liczy się tylko ten z serwera.
  konto(nick, zapis) { SIEC.nick = nick; KLUCZ = 'splawik-zapis-1-' + nick.toLowerCase(); const d = zapis; SIEC.log = []; S = oczysc(d); S.bonus = true; poWczytaniu(); $('start').textContent = d ? 'Płyń dalej' : 'Na ryby'; zapisz(); },
  stop() { bezZapisu = true; }, zapisz, mierz,
  // Serwer długo milczał: gra szła dalej, ale trafia to do „Kopiuj zacięcia”
  zator(ms) { if (!gra || document.hidden) return; zaciecia.push({ kiedy: new Date().toLocaleTimeString('pl'), ms: Math.round(ms), kod: 0, siec: 'stan', co: 'serwer długo nie odpowiadał' }); if (zaciecia.length > 50) zaciecia.shift(); },
}));
window.SIEC = SIEC;

// Do testów w konsoli
window.SPLAWIK = { zaciecia, pocztaX, pocztaCel, pocztaNag, zolwica, bliskie, zdjecie, skarbX, uzyj, muzyka, get dzwiekStan() { return A ? A.state : 'brak'; }, get cienWladcy() { return wladca; }, get jakosc() { return jakosc; }, pilnujPlynnosci, ustawObraz, set jakosc(v) { jakosc = v; stala = true; rozmiar(); }, get N() { return N; }, get tur() { return tur; }, get wyd() { return wydL[0] || null; }, get wydL() { return wydL; }, zacznijWyd, skladniki, nowaFala, moc, zanurz, wypusc, odpal, zacznijLowy, get lowy() { return lowy; }, talMax, punkty, holX, szczescie, startTur, get S() { return S; }, get R() { return R; }, krok: d => { t += d; krok(d); }, wcisnij, pusc, schowajZdobycz, otworz, zamknij, oczysc, losujRybe, uzyj, BESTIA, WLADCA, glosy: () => A && { szum: szum.gain.value, muzyka: szyna.gain.value, dzwiek: wyEf.gain.value, tik: wyTik.gain.value }, wladca: z => { wladca = z ? { x: S.x + z, z: strefa(S.x + z), t: 100 } : wladca; return wladca; }, ustaw: p => { pogoda = p; nastPog = 999; }, zegar, swiat: () => ({ lawica, butelka, cienie, monetyN, skoki, czas: S.czas, pogoda }), klaw, rysuj };
}
