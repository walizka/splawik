'use strict';
// Obsługa panelu admina. Listy wędek, ryb, kompanów itd. biorą się prosto z danych gry.
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, z => '&#' + z.charCodeAt(0) + ';'), li = n => Math.floor(n).toLocaleString('pl-PL');
let dane = { gracze: [], eventy: [] }, infoT;
function info(s, zle) { const i = $('info'); i.textContent = s; i.className = zle ? 'zle' : ''; i.hidden = false; clearTimeout(infoT); infoT = setTimeout(() => { i.hidden = true; }, 4000); }
async function wyslij(a, d = {}, cicho) {
  try { const r = await fetch('admin.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Splawik': '1' }, body: JSON.stringify({ a, ...d }) }), o = await r.json(); if (r.status === 401 && a !== 'zmienHaslo') { location.reload(); return null; } if (!o.ok) { info(o.blad, true); return null; } if (!cicho) { info(o.info || 'Zrobione.'); odswiez(); } return o; }
  catch { info('Brak połączenia z serwerem.', true); return null; }
}
const opcje = l => l.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('');
const wybor = (id, et, l) => `<label>${et}<select id="${id}">${opcje(l)}</select></label>`, pole = (id, et, v, min, max, krok = 1) => `<label>${et}<input id="${id}" type="number" value="${v}" min="${min}" max="${max}" step="${krok}"></label>`;
const alfa = l => l.sort((a, b) => a[1].localeCompare(b[1], 'pl'));
const MUT = alfa(Object.entries(MUTACJE).map(([k, m]) => [k, m.n + ' ×' + m.x])), RYB = alfa(RYBY.map(r => [r.id, r.n + ' (' + RZADKOSCI[r.r].n.toLowerCase() + ')']));
const lz = id => +$(id).value, nazwa = id => $(id).selectedOptions[0]?.textContent || '';

// Rodzaje eventów: [pola, dane, opis]
const E = {
  wydarzenie: [() => wybor('e1', 'Które', Object.entries(WYDARZENIA).map(([k, w]) => [k, w.n + ': ' + w.b])), () => ({ id: $('e1').value }), () => WYDARZENIA[$('e1').value].n],
  mutacja: [() => wybor('e1', 'Mutacja', MUT) + pole('e2', 'Szansa w %', 50, 1, 100), () => ({ m: $('e1').value, szansa: lz('e2') }), () => nazwa('e1') + ' na ' + lz('e2') + '%'],
  mnoznik: [() => `<div class="rzad">${pole('e1', 'Ceny ryb ×', 2, 1, 100, .5)}${pole('e2', 'Doświadczenie ×', 2, 1, 100, .5)}</div><div class="rzad">${pole('e3', 'Szczęście +', 0, 0, 1000, 10)}${pole('e4', 'Szybkość brań ×', 1, 1, 10, .5)}</div>`, () => ({ cena: lz('e1'), xp: lz('e2'), szcz: lz('e3') / 100, tempo: lz('e4') }), () => `ceny ×${lz('e1')}, doświadczenie ×${lz('e2')}, szczęście +${lz('e3')}, brania ×${lz('e4')}`],
  lowy: [() => wybor('e1', 'Bestia', BESTIE.map(b => [b.id, b.n])) + wybor('e2', 'Łowisko', STREFY.slice(0, TAJNE).map((s, i) => [i, s.n])), () => ({ id: $('e1').value, z: lz('e2') }), () => nazwa('e1') + ', ' + nazwa('e2')],
  pogoda: [() => wybor('e1', 'Pogoda', Object.entries(POGODY).map(([k, p]) => [k, p.n || k])), () => ({ id: $('e1').value }), () => 'pogoda ' + nazwa('e1')],
};
const WLAD = Object.values(RYBA).filter(f => !RYBY.includes(f)).map(f => [f.id, f.n + (f.bestia ? ' (bestia)' : ' (władca)')]);
const rybaPola = (l = RYB) => wybor('p1', 'Ryba', l) + wybor('p2', 'Mutacja', [['', 'bez mutacji'], ...MUT]) + `<label style="display:flex;gap:8px;align-items:center"><input id="p3" type="checkbox"> Olbrzym</label>`, rybaDane = () => ({ f: $('p1').value, m: $('p2').value, o: $('p3').checked }), rybaOpis = () => nazwa('p1') + ($('p2').value ? ', ' + nazwa('p2') : '') + ($('p3').checked ? ', olbrzym' : '');
// Prezent z listy: jedna rzecz albo wszystkie ('*'), czasem z liczbą
const zListy = (et, wsz, lista, ile) => [() => { const l = lista(), nr = typeof l[0][0] === 'number'; return wybor('p1', et, [['*', wsz], ...alfa(l)]).replace('<select', `<select data-nr="${nr ? 1 : ''}"`) + (ile ? pole('p2', ile[0], ile[1], 1, ile[2]) : ''); }, () => { const v = $('p1').value, d = { id: v !== '*' && $('p1').dataset.nr ? +v : v }; if (ile) d.n = lz('p2'); return d; }, () => et.split(' (')[0] + ': ' + nazwa('p1') + (ile ? ' × ' + lz('p2') : '')];
const P = {
  nastepna: [() => rybaPola(), rybaDane, () => 'następna ryba: ' + rybaOpis()], ryba: [() => rybaPola([['*', 'Po jednej z każdej ryby'], ...RYB, ...WLAD]), rybaDane, () => 'ryba: ' + rybaOpis()],
  kompan: zListy('Kompan', 'Wszyscy kompani', () => Object.entries(KOMPANI).map(([k, q]) => [k, q.n])), wedka: zListy('Wędka', 'Wszystkie wędki', () => WEDKI.map((w, i) => [i, w.n])),
  mapa: zListy('Mapa', 'Wszystkie mapy', () => STREFY.map((q, i) => [i, q.n + (i >= TAJNE ? ' (tajna)' : '')])), stroj: zListy('Strój', 'Wszystkie stroje', () => Object.entries(STROJE).map(([k, q]) => [k, q.n])),
  lodz: zListy('Łódź', 'Wszystkie łodzie', () => LODZIE.map((l, i) => [i, l.n])), relikt: zListy('Relikt', 'Wszystkie relikty', () => RELIKTY.map((q, i) => [i, q[0]])), puchar: zListy('Puchar', 'Wszystkie puchary', () => PUCHARY.map((q, i) => [i, q.n])),
  nurkowanie: zListy('Sprzęt (od razu najwyższy poziom)', 'Cały sprzęt', () => Object.entries(SPRZET_NUR).map(([k, q]) => [k, q.n])), wyprawa: zListy('Wyprawa (od razu ukończona, z nagrodą)', 'Wszystkie wyprawy', () => WYPRAWY.map(w => [w.id, w.n + (w.perk ? ' (perki do ' + w.perk + ')' : '')])),
  perk: zListy('Perk', 'Wszystkie perki', () => Object.entries(TALENTY).map(([k, q]) => [k, q.n]), ['O ile poziomów', 5, 15]), przyneta: zListy('Przynęta', 'Wszystkie przynęty', () => Object.entries(PRZYNETY).map(([k, q]) => [k, q.n]), ['Ile', 10, 10000]),
  runa: [() => wybor('p1', 'Runa na wędkę, którą gracz ma w łapie', Object.entries(RUNY).map(([k, q]) => [k, q.n + ': ' + q.d])), () => ({ id: $('p1').value }), () => nazwa('p1')], danie: [() => wybor('p1', 'Danie (działa od razu)', Object.entries(DANIA).map(([k, q]) => [k, q.n + ': ' + q.b])), () => ({ id: $('p1').value }), () => nazwa('p1')],
  ulepszenie: [() => wybor('p1', 'Które wędki', [['', 'Ta, którą gracz ma w łapie'], ['1', 'Wszystkie wędki gracza']]) + pole('p2', 'O ile (najwyżej do +10)', 10, 1, 10), () => ({ wsz: !!$('p1').value, n: lz('p2') }), () => 'ulepszenie wędek +' + lz('p2')],
  akwarium: [() => pole('p1', 'Ile miejsc w akwarium', 8, 1, 8), () => ({ n: lz('p1') }), () => lz('p1') + ' miejsc w akwarium'], fala: [() => pole('p1', 'Ile fal (bonusy bez resetu gry)', 1, 1, 100), () => ({ n: lz('p1') }), () => 'fale +' + lz('p1')],
  komplet: [() => '<p>Wszystkie wędki +10, mapy, wyprawy, kompani, stroje, łodzie, perki, relikty, puchary, sprzęt i przynęty. Tego nie da się cofnąć.</p>', () => ({}), () => 'WSZYSTKO'],
  kasa: [() => pole('p1', 'Ile monet', 10000, 1, 1e11), () => ({ n: lz('p1') }), () => li(lz('p1')) + ' monet'], xp: [() => pole('p1', 'Ile doświadczenia', 1000, 1, 1e9), () => ({ n: lz('p1') }), () => li(lz('p1')) + ' doświadczenia'],
  poziom: [() => pole('p1', 'O ile poziomów', 5, 1, 900), () => ({ n: lz('p1') }), () => '+' + lz('p1') + ' poziomów'], perki: [() => pole('p1', 'Ile punktów', 5, 1, 1000), () => ({ n: lz('p1') }), () => lz('p1') + ' punktów perków'],
};
const pokazE = () => { $('ePola').innerHTML = E[$('eTyp').value][0](); }, pokazP = () => { $('pPola').innerHTML = P[$('pTyp').value][0](); };
$('eTyp').onchange = pokazE; $('pTyp').onchange = pokazP; pokazE(); pokazP();
$('pKto').onchange = () => { $('pIluL').hidden = $('pKto').value !== 'losowi'; $('pGraczL').hidden = $('pKto').value !== 'jeden'; }; $('wKto').onchange = () => { $('wGraczL').hidden = $('wKto').value !== 'jeden'; };
$('eStart').onclick = () => { const e = E[$('eTyp').value]; wyslij('event', { typ: $('eTyp').value, dane: e[1](), minuty: lz('eMin'), opis: e[2]() }); };
$('eStop').onclick = () => wyslij('stopWszystko');
$('eLista').onclick = e => { const b = e.target.closest('button'); if (b) wyslij('stopEvent', { id: +b.dataset.id }); };
$('pDaj').onclick = () => { const p = P[$('pTyp').value]; wyslij('prezent', { typ: $('pTyp').value, dane: p[1](), opis: p[2](), kto: $('pKto').value, ilu: lz('pIlu'), gracz: lz('pGracz') }); };
$('wWyslij').onclick = async () => { if (await wyslij('wiadomosc', { tekst: $('wTekst').value, nadawca: $('wOd').value, sekundy: lz('wSek'), kto: $('wKto').value, gracz: lz('wGracz') })) $('wTekst').value = ''; };
$('cZapisz').onclick = () => wyslij('czat', { czat: $('cKto').value, sekundy: lz('cSek') });
$('wyloguj').onclick = async () => { await wyslij('wyloguj', {}, true); location.reload(); };
$('zmiana').onsubmit = async e => { e.preventDefault(); const f = e.target; if (await wyslij('zmienHaslo', { stare: f.stare.value, nowe: f.nowe.value })) f.reset(); };
$('szukaj').oninput = rysujGraczy;
$('gracze').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const id = +b.dataset.id, g = dane.gracze.find(q => q.id === id);
  if (b.dataset.a === 'daj') { $('pKto').value = 'jeden'; $('pKto').onchange(); $('pGracz').value = id; $('pTyp').focus(); $('pTyp').scrollIntoView({ block: 'center' }); }
  if (b.dataset.a === 'ban' && confirm((g.ban ? 'Odbanować: ' : 'Zbanować: ') + g.nick + '?')) wyslij('gracz', { id, ban: !g.ban });
  if (b.dataset.a === 'pisze') wyslij('gracz', { id, pisze: !g.pisze });
  if (b.dataset.a === 'haslo') { const h = prompt('Nowe hasło dla gracza ' + g.nick + ' (co najmniej 6 znaków):'); if (h) wyslij('gracz', { id, haslo: h }); }
};
function rysujGraczy() {
  const s = $('szukaj').value.toLowerCase(), l = dane.gracze.filter(g => g.nick.toLowerCase().includes(s));
  $('gracze').innerHTML = l.map(g => { const z = g.x === null ? '' : STREFY.find(q => g.x >= q.od && g.x < q.do)?.n || ''; return `<tr><td><i class="on ${g.online ? 't' : ''}"></i>${esc(g.nick)}${g.ban ? ' (ban)' : ''}</td><td>${g.poziom}</td><td>${li(g.kasa)}</td><td>${g.online ? esc(z) : 'offline'}</td><td>${g.czeka}</td><td><button data-a="daj" data-id="${g.id}">Daj coś</button><button class="c" data-a="pisze" data-id="${g.id}">${g.pisze ? 'Zabierz czat' : 'Daj czat'}</button><button class="c" data-a="haslo" data-id="${g.id}">Nowe hasło</button><button class="c" data-a="ban" data-id="${g.id}">${g.ban ? 'Odbanuj' : 'Zbanuj'}</button></td></tr>`; }).join('') || '<tr><td colspan="6">Nie ma tu jeszcze graczy.</td></tr>';
}
const opisE = e => { const d = e.dane; return { wydarzenie: () => WYDARZENIA[d.id]?.n, mutacja: () => 'Mutacja ' + MUTACJE[d.m]?.n + ', ' + d.szansa + '%', mnoznik: () => `Ceny ×${d.cena}, doświadczenie ×${d.xp}, szczęście +${Math.round(d.szcz * 100)}, brania ×${d.tempo}`, lowy: () => BESTIE.find(b => b.id === d.id)?.n + ', ' + STREFY[d.z]?.n, pogoda: () => 'Pogoda: ' + (POGODY[d.id]?.n || d.id) }[e.typ](); };
let pierwszy = true, listaG = '';
async function odswiez() {
  const o = await wyslij('stan', {}, true); if (!o) return; dane = o; $('ile').textContent = 'Online: ' + o.gracze.filter(g => g.online).length + ' z ' + o.gracze.length;
  if (!$('gracze').contains(document.activeElement)) rysujGraczy();
  $('eLista').innerHTML = o.eventy.map(e => `<div class="ev"><span>${esc(opisE(e))}<br><small>jeszcze ${Math.floor(e.zostalo / 60)}:${String(e.zostalo % 60).padStart(2, '0')}</small></span><button class="c" data-id="${e.id}">Zatrzymaj</button></div>`).join('') || '<p>Nic teraz nie działa.</p>';
  $('dziennik').innerHTML = o.dziennik.map(d => `<li>${new Date(d.czas * 1000).toLocaleString('pl-PL')}: ${esc(d.opis)}</li>`).join('');
  const h = opcje(o.gracze.map(g => [g.id, g.nick + (g.online ? ' (online)' : '')])); if (h !== listaG) { listaG = h; for (const s of document.querySelectorAll('.gracze')) { const v = s.value; s.innerHTML = h; if (v) s.value = v; } }
  if (pierwszy) { pierwszy = false; $('wOd').value = o.ust.nadawca; $('wSek').value = o.ust.admin_s; $('cKto').value = o.ust.czat; $('cSek').value = o.ust.czat_s; }
}
async function aktualizacja(sprawdz) {
  const b = [$('aSprawdz'), $('aStart')]; for (const q of b) q.disabled = true; $('aInfo').textContent = sprawdz ? 'Sprawdzam...' : 'Pobieram nową wersję. Nie zamykaj strony...';
  const o = await wyslij('aktualizuj', { sprawdz }, true); $('aInfo').textContent = o ? o.info : 'Nie udało się. Gra działa dalej na starej wersji.'; for (const q of b) q.disabled = false;
  if (o && o.gotowe) { $('aInfo').textContent += ' Odświeżam panel...'; setTimeout(() => location.reload(), 1800); }
}
$('aSprawdz').onclick = () => aktualizacja(true); $('aStart').onclick = () => aktualizacja(false);
odswiez(); setInterval(() => { if (!document.hidden) odswiez(); }, 2500);
}
