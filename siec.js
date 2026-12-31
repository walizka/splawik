'use strict';
// Gra przez serwer: logowanie, zapis na koncie, inni gracze, prezenty, eventy i wiadomości.
// Gdy serwera PHP nie ma, ten plik nic nie pokazuje i gra działa jak dawniej, dla jednej osoby.
{
const $ = i => document.getElementById(i);
let karta = '', hid = 0, od = 0, dziala = false, brudne = false, ostZapis = 0, trwa = false, znane = [], ja = 0, bledy = 0, najRtt = 1e9;
async function api(a, d = {}, naKoniec) {
  const tresc = JSON.stringify({ a, karta, hid, ...d }), r = await fetch('api.php', { method: 'POST', credentials: 'same-origin', keepalive: !!naKoniec && tresc.length < 60000, headers: { 'Content-Type': 'application/json', 'X-Splawik': '1' }, body: tresc });
  if (!(r.headers.get('content-type') || '').includes('json')) { const e = new Error('Błąd serwera ' + r.status + '.'); if (r.status >= 500) e.kod = r.status; throw e; }
  const o = await r.json(); if (!o.ok) { const e = new Error(o.blad); e.kod = r.status; throw e; } return o;
}
let przyjete = 0; // ile wpisów dziennika serwer już potwierdził od zalogowania
function przerwij(tekst, kod) { $('przZapis').hidden = kod !== 422; dziala = false; SIEC.stop(); $('przTxt').textContent = tekst; $('przerwa').hidden = false; $('przOk').focus(); }
$('przOk').onclick = () => location.reload();
$('przZapis').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ nick: SIEC.nick, powod: $('przTxt').textContent, jezyk: JEZYK, zapis: SIEC.S, dziennik: SIEC.log })], { type: 'application/json' })); a.download = 'splawik-zapis.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };

function zaloguj(o, zapis) {
  karta = o.karta; przyjete = 0; if (o.t) SIEC.roz = o.t - performance.now() / 1000; hid = o.hid || 0; SIEC.tytuly = o.tytuly || {}; SIEC.losDo = 0; noweLosy(o.losy); ja = SIEC.ja = o.id; od = o.od; $('wiesci').replaceChildren(); for (const w of o.czat || []) doCzatu(w); SIEC.konto(o.nick, zapis); $('kForm').hidden = true; try { localStorage.setItem('splawik-konto', '1'); } catch { /* bez pamięci przeglądarki */ } $('kInfo').textContent = 'Grasz jako ' + o.nick + '.'; $('kWyloguj').hidden = false; $('online').hidden = false;
  SIEC.poZapisie = () => { brudne = true; }; brudne = true; dziala = true; petla(); $('start').focus();
}
$('kForm').onsubmit = async e => {
  e.preventDefault(); const co = e.submitter?.value || 'zaloguj'; $('kInfo').textContent = 'Chwilka...'; for (const b of $('kForm').querySelectorAll('button')) b.disabled = true;
  try { const o = await api(co, { nick: $('kNick').value.trim(), haslo: $('kHaslo').value }); $('kHaslo').value = ''; zaloguj(o, o.zapis); }
  catch (b) { $('kInfo').textContent = b.kod ? b.message : 'Brak połączenia z serwerem.'; }
  for (const b of $('kForm').querySelectorAll('button')) b.disabled = false;
};
// Serwer porównuje zapis z dziennikiem zarobków i oddaje świeże losy na kolejne ryby
const noweLosy = l => { SIEC.losy = l.filter(q => q[0] > SIEC.losDo); };
let wToku = null;
async function zapiszNaSerwer(naKoniec) {
  if (wToku && !naKoniec) await wToku.catch(() => {});
  const l = znane.filter(i => SIEC.S.prez.includes(i)), n = SIEC.log.length; brudne = false; ostZapis = performance.now();
  wToku = api('zapisz', { zapis: SIEC.S, odebrane: l, dziennik: SIEC.log, dzOd: przyjete, losDo: SIEC.losGotowe, hol: SIEC.hol }, naKoniec);
  try { const o = await wToku; SIEC.log.splice(0, n); przyjete += n; znane = znane.filter(i => !l.includes(i)); noweLosy(o.losy); } catch (e) { brudne = true; throw e; } finally { wToku = null; }
}
SIEC.wyloguj = async () => { try { SIEC.zapisz(); await zapiszNaSerwer(); await api('wyloguj'); } catch (e) { if (e.kod === 422) { przerwij(e.message, e.kod); return; } SIEC.toast('Nie udało się połączyć z serwerem.', 'zle'); return; } dziala = false; SIEC.stop(); try { localStorage.removeItem('splawik-konto'); } catch { /* jak wyżej */ } location.reload(); };
$('kWyloguj').onclick = SIEC.wyloguj;
// Przed przeładowaniem strony czekamy, aż serwer przyjmie zapis. Bez tego nowa strona wczytuje stare konto.
let wychodzi = false;
SIEC.przedOdswiezeniem = async () => {
  if (!dziala) return true; if (wychodzi) return false; wychodzi = true;
  try { SIEC.zapisz(); await zapiszNaSerwer(); dziala = false; SIEC.stop(); return true; }
  catch (e) { if ([401, 403, 409, 422].includes(e.kod)) przerwij(e.message, e.kod); else SIEC.toast('Nie udało się zapisać gry. Spróbuj za chwilę.', 'zle'); return false; }
  finally { wychodzi = false; }
};

// Wiadomość admina to ogłoszenie na środku; wiadomości graczy są w oknie czatu i w dymku nad głową
function doCzatu(w) {
  const l = $('wiesci'), naDole = l.scrollHeight - l.scrollTop - l.clientHeight < 40, e = document.createElement('div'), b = document.createElement('b'); e.dataset.obcy = 1;
  const ty = w.gracz && TYTULY[SIEC.tytuly[w.gracz]]; if (ty) { const s = document.createElement('span'); s.className = 'tytul'; s.textContent = ty[0]; s.style.background = ty[1]; e.append(s); }
  b.textContent = w.nadawca + ': '; e.append(b, w.tekst); if (+w.gracz === ja) e.className = 'moje'; l.append(e); while (l.children.length > 80) l.firstChild.remove(); if (naDole) l.scrollTop = l.scrollHeight;
}
function wiesc(w) {
  const s = Math.max(1, Math.min(60, +w.sekundy || 5)) * 1000;
  if (!w.gracz) { SIEC.toast(w.nadawca + ': ' + w.tekst, 'dobrze admin', s); return; }
  SIEC.dymki.set(+w.gracz === ja ? 0 : +w.gracz, { s: w.tekst, do: performance.now() + s }); doCzatu(w); if (!czatOtw && +w.gracz !== ja) { nowe++; pokazCzat(); }
}
async function obieg() {
  const t0 = performance.now(), o = await api('stan', { od, stan: SIEC.gra ? SIEC.stan() : { ...SIEC.stan(), st: 'spokoj' } }), rtt = performance.now() - t0; if (!dziala) return; bledy = 0;
  if (o.t) { const roz = o.t - (t0 + rtt / 2) / 1000; if (rtt < najRtt || Math.abs(roz - SIEC.roz) > .5 + rtt / 1000) { SIEC.roz = roz; najRtt = rtt; } } // zegar serwera z najszybszej odpowiedzi
  if (SIEC.gra) { if (o.wynik && o.wynik.id !== hid) { SIEC.poWymianie(o.wynik); hid = o.wynik.id; SIEC.zapisz(); } SIEC.stanHandlu(o.handel || null); }
  SIEC.nowyPolow(o.polow); SIEC.nowyTurg(o.turg); SIEC.prognoza = [performance.now(), o.prognoza || []]; SIEC.tytuly = o.tytuly || {}; SIEC.przyjmij(o.gracze); for (const w of o.wiadomosci) { od = Math.max(od, +w.id); wiesc(w); }
  $('online').textContent = 'Online: ' + (o.gracze.length + 1); SIEC.czat = o.czat; pokazCzat();
  if (SIEC.gra) { SIEC.zlapane(o.zlapane || []); SIEC.eventy(o.eventy); znane = o.prezenty.map(p => p.id); if (o.prezenty.length) { for (const p of o.prezenty) SIEC.dar(p); SIEC.zapisz(); await zapiszNaSerwer(); } }
  if ((brudne || SIEC.losy.length < 6) && performance.now() - ostZapis > 5000) await zapiszNaSerwer();
}
// Polecenie handlu. Przed ofertą i zgodą serwer musi znać najnowszy zapis.
SIEC.handluj = async (co, d = {}) => {
  try { if (co === 'oferta' || co === 'ok') { SIEC.zapisz(); await zapiszNaSerwer(); } const o = await api('handel', { co, nr: SIEC.handel?.id, ...d }); if (co !== 'ok' && dziala) SIEC.stanHandlu(o.handel || null); return true; }
  catch (e) { if (e.kod !== 425) SIEC.toast(e.kod ? e.message : 'Brak połączenia z serwerem.', 'zle'); return false; }
};
// Polecenie rynku. Serwer zmienia zapis konta i odsyła, co zeszło i co przyszło; gra robi u siebie to samo.
SIEC.rynek = async (co, d = {}) => {
  try {
    if (!dziala) return null; if (co !== 'lista') { SIEC.zapisz(); await zapiszNaSerwer(); } const o = await api('rynek', { co, ...d }); if (!dziala) return null;
    if (o.wynik && o.wynik.id !== hid) { SIEC.poWymianie(o.wynik); hid = o.wynik.id; SIEC.zapisz(); } return o.rynek;
  } catch (e) { SIEC.toast(e.kod ? e.message : 'Brak połączenia z serwerem.', 'zle'); return null; }
};
// Pyta serwer, czy to my złowiliśmy bestię albo władcę jako pierwsi
const uparcie = async (a, nr) => { for (let i = 0; i < 6; i++) { try { return await api(a, { nr }); } catch (e) { if (e.kod && e.kod < 500) return { moje: false }; await new Promise(r => setTimeout(r, 1500)); } } return { moje: false, siec: true }; };
// Serwer zapamiętuje początek holu, więc walkę można dokończyć, gdy ktoś inny był szybszy
SIEC.zaczep = nr => uparcie('zaczep', nr); SIEC.upoluj = nr => uparcie('upoluj', nr);
SIEC.pobierzRanking = () => api('ranking');
async function petla() {
  if (trwa) return; trwa = true;
  while (dziala) {
    try { await obieg(); }
    catch (e) { if ([401, 403, 409, 422].includes(e.kod)) { przerwij(e.message, e.kod); break; } if (++bledy > 40) { przerwij('Straciliśmy połączenie z serwerem. Wczytaj grę jeszcze raz.'); break; } if (bledy === 3) SIEC.toast('Brak połączenia z serwerem. Próbuję dalej.', 'zle'); if (bledy > 2) $('online').textContent = 'Łączę ponownie...'; }
    await new Promise(r => setTimeout(r, bledy ? Math.min(8000, 1000 * bledy) : 700));
  }
  trwa = false;
}
// Gdy zapis właśnie trwa, nie wysyłamy drugiego: te same zarobki doszłyby dwa razy i serwer odrzuciłby zapis
addEventListener('pagehide', () => { if (dziala && SIEC.gra) { SIEC.zapisz(); if (!wToku) zapiszNaSerwer(true).catch(() => {}); try { sessionStorage.setItem('splawik-wyszedl', Date.now()); } catch { /* bez pamięci karty */ } } });

// Okno czatu można schować pod przycisk (na telefonie na początku jest schowane). T otwiera je i włącza pisanie.
let serwer = false, nowe = 0, czatOtw = !matchMedia('(max-width:760px),(max-height:560px)').matches;
try { const q = localStorage.getItem('splawik-czat'); if (q) czatOtw = q === '1'; } catch { /* bez pamięci przeglądarki */ }
function ustawCzat(v) { czatOtw = v; if (v) nowe = 0; try { localStorage.setItem('splawik-czat', v ? '1' : '0'); } catch { /* jak wyżej */ } if (!v) document.activeElement?.blur(); pokazCzat(); }
function pokazCzat() {
  const c = $('czat'), nowy = c.hidden; c.hidden = !(serwer && SIEC.gra && czatOtw); $('bCzat').hidden = !(serwer && SIEC.gra) || czatOtw; $('czatN').hidden = !nowe; $('czatN').textContent = nowe > 99 ? '99+' : nowe; const moze = dziala && SIEC.czat; $('czatPole').hidden = !moze; $('czatInfo').hidden = moze;
  $('czatInfo').textContent = dziala ? 'Admin wyłączył ci pisanie. Możesz tylko czytać.' : 'Zaloguj się na konto, żeby pisać. Odśwież stronę i wpisz nick z hasłem.';
  if (nowy && !c.hidden) $('wiesci').scrollTop = $('wiesci').scrollHeight;
}
$('bCzat').onclick = () => { ustawCzat(true); $('bCzat').blur(); }; $('czatX').onclick = () => ustawCzat(false);
function otworzCzat() { ustawCzat(true); if (!$('czatPole').hidden) $('czatT').focus(); else if (SIEC.gra) SIEC.toast($('czatInfo').textContent, 'zle'); }
$('start').addEventListener('click', () => setTimeout(pokazCzat));
$('czatT').onfocus = () => { $('czatT').placeholder = 'Napisz i naciśnij Enter'; $('wiesci').scrollTop = $('wiesci').scrollHeight; };
$('czatT').onblur = () => { $('czatT').placeholder = matchMedia('(pointer:coarse)').matches ? 'Dotknij, żeby pisać' : 'Naciśnij T, żeby pisać'; }; $('czatT').onblur();
$('czat').onsubmit = async e => { e.preventDefault(); const s = $('czatT').value.trim(); $('czatT').value = ''; document.activeElement.blur(); $('wiesci').scrollTop = $('wiesci').scrollHeight; if (s) try { await api('czat', { tekst: s }); } catch (b) { if (!$('czatT').value) $('czatT').value = s; SIEC.toast(b.kod ? b.message : 'Nie udało się wysłać.', 'zle'); } };
$('czat').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') document.activeElement.blur(); });
addEventListener('pointerdown', e => { if (!e.target.closest?.('#czat') && $('czat').contains(document.activeElement)) document.activeElement.blur(); }, true);
addEventListener('keydown', e => { if ((e.code === 'KeyT' || e.key === 'Enter') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && serwer && SIEC.gra && $('przerwa').hidden && $('panel').hidden && (e.code === 'KeyT' || $('zdobycz').hidden) && !e.target.closest?.(e.code === 'KeyT' ? 'input,textarea' : 'input,button,textarea')) { e.preventDefault(); otworzCzat(); } });

// Konto wczytujemy do skutku. Dopóki serwer nie odpowie, nie wolno zacząć gry, bo ruszyłaby bez konta, od zera.
(async () => {
  const st = $('start'), napis = st.textContent, bylo = () => { try { return localStorage.getItem('splawik-konto') === '1'; } catch { return false; } }; st.disabled = true; $('jezyk').disabled = true;
  try { const w = +sessionStorage.getItem('splawik-wyszedl'); sessionStorage.removeItem('splawik-wyszedl'); if (w && Date.now() - w < 5000) await new Promise(r => setTimeout(r, 1500)); } catch { /* bez pamięci karty */ }
  for (let i = 0; ; i++) {
    try { const o = await api('ja'); serwer = true; $('konto').hidden = false; st.textContent = napis; st.disabled = false; $('kForm').hidden = false; if (o.zalogowany) zaloguj(o, o.zapis); else $('kInfo').textContent = ''; break; }
    catch (e) {
      if (e.kod && e.kod < 500) { $('konto').hidden = false; $('kInfo').textContent = e.message; break; }
      if (!e.kod && !bylo()) { st.textContent = napis; st.disabled = false; break; } // nie ma serwera: gra dla jednej osoby
      $('konto').hidden = false; $('kForm').hidden = true; st.textContent = 'Łączę z kontem...'; $('kInfo').textContent = 'Serwer nie odpowiada. Próbuję dalej, twoje konto jest bezpieczne.';
      await new Promise(r => setTimeout(r, Math.min(8000, 1500 + i * 1000)));
    }
  }
  $('jezyk').disabled = false;
})();
}
