// Przepisuje ceny i liczby z dane*.js do serwer/gra.json, żeby serwer mógł sprawdzać zapisy.
// Uruchom po każdej zmianie danych: node serwer/eksport.js
const fs = require('fs'), vm = require('vm'), d = __dirname + '/../';
const src = ['dane', 'dane2', 'dane3', 'rysunki', 'dane4', 'dane5', 'dane6', 'dane7', 'pokazy', 'wyglad', 'dane8', 'dane9'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace(/'use strict';/, '')).join('\n');
const o = vm.runInThisContext(src + `;(() => { const m = (t, f) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, f(v)]));
return { pogoda: { cena: Math.max(...Object.values(POGODY).map(p => p.cena || 1)), szcz: Math.max(...Object.values(POGODY).map(p => p.szcz || 0)) }, TAJNE, TAL_MAX, NUR_MAX, bestiaCena: BESTIA_CENA, bestiaPremia: BESTIA_PREMIA, pogodaWaga: m(POGODY, p => p.waga), wydCzas: m(WYDARZENIA, q => q.czas), strefy: STREFY.map(s => ({ do: s.do, baza: s.baza, bon: s.bon || {} })), rzadkosci: RZADKOSCI.map(r => ({ mnoz: r.mnoz, xp: r.xp, waga: r.waga })),
ryby: Object.fromEntries(RYBY.map(r => [r.id, { z: r.z, r: r.r, kg: r.kg, w: r.w || null }])), wladcy: Object.fromEntries(WLADCY.map(w => [w.id, { z: w.z, kg: w.kg }])), bestie: Object.fromEntries(BESTIE.map(b => [b.id, { kg: b.kg, wedka: b.wedka, od: b.od }])),
mutacje: m(MUTACJE, q => ({ x: q.x, waga: q.waga, w: q.w || null })), wycofane: WYCOFANE, wedki: WEDKI.map(w => ({ cena: w.cena || 0, szcz: w.szcz, mut: w.mut, pas: w.pas || [] })), lodzie: LODZIE.map(l => l.cena || 0), kompani: m(KOMPANI, k => ({ cena: k.cena || 0, p: k.p })), stroje: m(STROJE, s => s.cena || 0),
runy: RUNY, przynety: m(PRZYNETY, p => ({ cena: p.cena, szcz: p.szcz, mut: p.mut })), dania: m(DANIA, q => q.e), wydarzenia: m(WYDARZENIA, q => q.e), nur: m(SPRZET_NUR, q => q.cena), relikty: RELIKTY.length, puchary: PUCHARY.map(p => ({ poz: p.poz, nag: p.nag })),
talenty: Object.keys(TALENTY), osi: OSIAGNIECIA.map(q => [q[0], q[2]]), fabula: FABULA.map(q => ({ t: q.t, cel: q.cel, z: q.z ?? 0, r: q.r ?? 0, nag: q.nag, w: q.w || 0 })),
wyprawy: WYPRAWY.map(w => ({ id: w.id, po: w.po, w: w.w ?? null, perk: w.perk || 0, pkt: w.pkt || 0, kroki: w.kroki.map(k => ({ t: k.t, cel: k.cel, z: k.z ?? 0, r: k.r ?? 0, otw: k.otw })) })), fala: { bonus: FALA_BONUS, wedki: FALA_WEDKI } }; })()`);
fs.writeFileSync(__dirname + '/gra.json', JSON.stringify(o));
