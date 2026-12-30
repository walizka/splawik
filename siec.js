'use strict';
// Gra przez serwer: logowanie, zapis na koncie, inni gracze, prezenty, eventy i wiadomości.
// Gdy serwera PHP nie ma, ten plik nic nie pokazuje i gra działa jak dawniej, dla jednej osoby.
{
const $ = i => document.getElementById(i);
let karta = '', od = 0, dziala = false, brudne = false, ostZapis = 0, trwa = false, znane = [], ja = 0, bledy = 0;
async function api(a, d = {}, naKoniec) {
  const tresc = JSON.stringify({ a, karta, ...d }), r = await fetch('api.php', { method: 'POST', credentials: 'same-origin', keepalive: !!naKoniec && tresc.length < 60000, headers: { 'Content-Type': 'application/json', 'X-Splawik': '1' }, body: tresc });
  if (!(r.headers.get('content-type') || '').includes('json')) throw new Error('brak serwera');
  const o = await r.json(); if (!o.ok) { const e = new Error(o.blad); e.kod = r.status; throw e; } return o;
}
function przerwij(tekst) { dziala = false; SIEC.stop(); $('przTxt').textContent = tekst; $('przerwa').hidden = false; $('przOk').focus(); }
$('przOk').onclick = () => location.reload();

function zaloguj(o, zapis) {
  karta = o.karta; SIEC.losDo = 0; noweLosy(o.losy); ja = o.id; od = o.od; $('wiesci').replaceChildren(); for (const w of o.czat || []) doCzatu(w); SIEC.konto(o.nick, zapis); $('kForm').hidden = true; $('kInfo').textContent = 'Grasz jako ' + o.nick + '.'; $('kWyloguj').hidden = false; $('online').hidden = false;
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
  wToku = api('zapisz', { zapis: SIEC.S, odebrane: l, dziennik: SIEC.log, losDo: SIEC.losGotowe, hol: SIEC.hol }, naKoniec);
  try { const o = await wToku; SIEC.log.splice(0, n); znane = znane.filter(i => !l.includes(i)); noweLosy(o.losy); } catch (e) { brudne = true; throw e; } finally { wToku = null; }
}
SIEC.wyloguj = async () => { try { SIEC.zapisz(); await zapiszNaSerwer(); await api('wyloguj'); } catch (e) { if (e.kod === 422) { przerwij(e.message); return; } SIEC.toast('Nie udało się połączyć z serwerem.', 'zle'); return; } dziala = false; SIEC.stop(); location.reload(); };
$('kWyloguj').onclick = SIEC.wyloguj;

// Wiadomość admina to ogłoszenie na środku; wiadomości graczy są w oknie czatu i w dymku nad głową
let nowe = 0;
function doCzatu(w) {
  const l = $('wiesci'), naDole = l.scrollHeight - l.scrollTop - l.clientHeight < 40, e = document.createElement('div'), b = document.createElement('b');
  b.textContent = w.nadawca + ': '; e.append(b, w.tekst); if (+w.gracz === ja) e.className = 'moje'; l.append(e); while (l.children.length > 80) l.firstChild.remove(); if (naDole) l.scrollTop = l.scrollHeight;
}
function wiesc(w) {
  const s = Math.max(1, Math.min(60, +w.sekundy || 5)) * 1000;
  if (!w.gracz) { SIEC.toast(w.nadawca + ': ' + w.tekst, 'dobrze admin', s); return; }
  SIEC.dymki.set(+w.gracz === ja ? 0 : +w.gracz, { s: w.tekst, do: performance.now() + s }); doCzatu(w);
  if ($('czat').hidden && +w.gracz !== ja) { nowe++; $('czatN').textContent = nowe > 99 ? '99+' : nowe; $('czatN').hidden = false; }
}
async function obieg() {
  const o = await api('stan', { od, stan: SIEC.gra ? SIEC.stan() : { ...SIEC.stan(), st: 'spokoj' } }); if (!dziala) return; bledy = 0;
  SIEC.przyjmij(o.gracze); for (const w of o.wiadomosci) { od = Math.max(od, +w.id); wiesc(w); }
  $('online').textContent = 'Online: ' + (o.gracze.length + 1); SIEC.czat = o.czat; przyciskCzatu(); poleCzatu();
  if (SIEC.gra) { SIEC.eventy(o.eventy); znane = o.prezenty.map(p => p.id); if (o.prezenty.length) { for (const p of o.prezenty) SIEC.dar(p); SIEC.zapisz(); await zapiszNaSerwer(); } }
  if ((brudne || SIEC.losy.length < 6) && performance.now() - ostZapis > 5000) await zapiszNaSerwer();
}
async function petla() {
  if (trwa) return; trwa = true;
  while (dziala) {
    try { await obieg(); }
    catch (e) { if ([401, 403, 409, 422].includes(e.kod)) { przerwij(e.message); break; } if (++bledy > 40) { przerwij('Straciliśmy połączenie z serwerem. Wczytaj grę jeszcze raz.'); break; } if (bledy === 3) SIEC.toast('Brak połączenia z serwerem. Próbuję dalej.', 'zle'); if (bledy > 2) $('online').textContent = 'Łączę ponownie...'; }
    await new Promise(r => setTimeout(r, bledy ? Math.min(8000, 1000 * bledy) : 700));
  }
  trwa = false;
}
addEventListener('pagehide', () => { if (dziala && SIEC.gra) { SIEC.zapisz(); zapiszNaSerwer(true).catch(() => {}); } });

// Przycisk widać zawsze, gdy jest serwer. Kto nie może pisać, dowie się dlaczego.
let serwer = false;
function przyciskCzatu() { $('bCzat').hidden = !(serwer && SIEC.gra && $('czat').hidden); }
function poleCzatu() { $('czatPole').hidden = !SIEC.czat; $('czatInfo').hidden = SIEC.czat; }
function otworzCzat() {
  if (!SIEC.gra) return; if (!dziala) { SIEC.toast('Zaloguj się na konto, żeby pisać. Odśwież stronę i wpisz nick z hasłem.', 'zle'); return; }
  nowe = 0; $('czatN').hidden = true; poleCzatu(); $('czat').hidden = false; $('bCzat').hidden = true; $('wiesci').scrollTop = $('wiesci').scrollHeight; (SIEC.czat ? $('czatT') : $('czatX')).focus();
}
const zamknijCzat = () => { $('czat').hidden = true; $('czatT').blur(); przyciskCzatu(); };
$('start').addEventListener('click', () => setTimeout(przyciskCzatu));
$('bCzat').onclick = () => { $('bCzat').blur(); otworzCzat(); };
$('czatX').onclick = zamknijCzat;
// Po wysłaniu okno zostaje otwarte; pusty Enter je zamyka, a kliknięcie w grę oddaje klawisze wydrze
$('czat').onsubmit = async e => { e.preventDefault(); const s = $('czatT').value.trim(); if (!s) { zamknijCzat(); return; } $('czatT').value = ''; $('wiesci').scrollTop = $('wiesci').scrollHeight; try { await api('czat', { tekst: s }); } catch (b) { if (!$('czatT').value) $('czatT').value = s; SIEC.toast(b.kod ? b.message : 'Nie udało się wysłać.', 'zle'); } };
$('czat').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') zamknijCzat(); });
addEventListener('pointerdown', e => { if (!e.target.closest?.('#czat') && $('czat').contains(document.activeElement)) document.activeElement.blur(); }, true);
addEventListener('keydown', e => { if ((e.code === 'KeyT' || e.key === 'Enter') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && serwer && SIEC.gra && $('przerwa').hidden && $('panel').hidden && (e.code === 'KeyT' || $('zdobycz').hidden) && !e.target.closest?.(e.code === 'KeyT' ? 'input,textarea' : 'input,button,textarea')) { e.preventDefault(); otworzCzat(); } });

(async () => { try { const o = await api('ja'); serwer = true; $('konto').hidden = false; if (o.zalogowany) zaloguj(o, o.zapis); } catch { /* brak serwera: gra dla jednej osoby */ } })();
}
