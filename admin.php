<?php
// Panel admina Spławika. Pierwsze hasło można ustawić tylko z komputera, na którym działa serwer.
declare(strict_types=1);
require_once __DIR__ . '/serwer/baza.php';

function lokalnie(): bool { return in_array(ip(), ['127.0.0.1', '::1'], true) && !isset($_SERVER['HTTP_X_FORWARDED_FOR']) && !isset($_SERVER['HTTP_FORWARDED']) && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/', (string)($_SERVER['HTTP_HOST'] ?? '')); }
function jestAdmin(): bool { $s = sesja('splawik_admin'); return $s && $s['admin']; }
function onlineSql(): string { return 'widziany > ' . sprintf('%.3F', microtime(true) - ONLINE_S) . ' AND ban = 0'; }

// Kto dostaje: wszyscy, online, losowi (z online) albo jeden gracz
function odbiorcy(array $d): array {
    switch ($d['kto'] ?? '') {
        case 'wszyscy': return pytaj('SELECT id FROM gracze WHERE ban = 0')->fetchAll(PDO::FETCH_COLUMN);
        case 'online': return pytaj('SELECT id FROM gracze WHERE ' . onlineSql())->fetchAll(PDO::FETCH_COLUMN);
        case 'losowi': return pytaj('SELECT id FROM gracze WHERE ' . onlineSql() . ' ORDER BY ' . (mysql() ? 'RAND()' : 'RANDOM()') . ' LIMIT ?', [(int)liczba($d['ilu'] ?? 1, 1, 500, 1)])->fetchAll(PDO::FETCH_COLUMN);
        case 'jeden': return [(int)graczNick($d)['id']];
    }
    return [];
}
// Gdy brakuje serwer/aktualizacja.php (np. ktoś wgrał sam admin.php), pobiera go z GitHuba
function wczytajAktualizacje(): void {
    $c = __DIR__ . '/serwer/aktualizacja.php'; $dobry = fn($t) => is_string($t) && str_starts_with($t, '<?php') && str_contains($t, 'const AKTUALIZACJA_WERSJA = 2;');
    if (!is_file($c) || !$dobry(file_get_contents($c))) {
        $u = 'https://raw.githubusercontent.com/walizka/splawik/main/serwer/aktualizacja.php?t=' . time(); $t = false; $p = 'brak curl';
        if (function_exists('curl_init')) { $q = curl_init($u); curl_setopt_array($q, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_TIMEOUT => 25, CURLOPT_USERAGENT => 'gra-aktualizacja']); $t = curl_exec($q); $p = curl_error($q) ?: 'kod ' . curl_getinfo($q, CURLINFO_RESPONSE_CODE); }
        elseif (ini_get('allow_url_fopen')) { $t = @file_get_contents($u); $p = 'hosting nie wpuszcza na GitHuba'; }
        if (is_string($t) && str_contains($t, 'function aktualizuj(') && !$dobry($t)) blad('GitHub podaje jeszcze starą kopię pliku. Spróbuj za 5 minut.', 502);
        if (!$dobry($t)) blad("Nie mogę pobrać pliku z GitHuba ($p).", 502);
        if (@file_put_contents($c, $t) !== strlen($t)) blad('PHP nie może zapisywać w folderze serwer. Zmień uprawnienia folderu gry na hostingu.', 500);
        if (function_exists('opcache_invalidate')) @opcache_invalidate($c, true);
    }
    require_once $c;
}
// Admin wpisuje nick, wielkość liter nie ma znaczenia
function graczNick(array $d): array {
    $n = tekst($d['gracz'] ?? '', 40); if ($n === '') blad('Wpisz nick gracza.');
    return wiersz('SELECT * FROM gracze WHERE klucz = ?', [mb_strtolower($n)]) ?? blad("Nie ma gracza o nicku $n.");
}
function czyste(mixed $d): array { // proste pola: liczby, prawda/fałsz i krótkie teksty
    $w = []; foreach (array_slice(is_array($d) ? $d : [], 0, 12, true) as $k => $v) if (is_string($k) && preg_match('/^[a-z]{1,12}$/', $k)) { if (is_bool($v) || is_int($v)) $w[$k] = $v; elseif (is_float($v)) $w[$k] = $v; elseif (is_string($v)) $w[$k] = tekst($v, 60); } return $w;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') obsluz(function (array $d): array {
    $a = $d['a'] ?? ''; $mam = ustawienie('admin_haslo');
    if ($a === 'ustawHaslo' || $a === 'zaloguj') {
        $h = is_string($d['haslo'] ?? null) ? $d['haslo'] : '';
        if ($a === 'ustawHaslo') {
            if ($mam) blad('Hasło admina jest już ustawione.', 403); if (!lokalnie()) blad('Pierwsze hasło ustawisz tylko na komputerze z serwerem.', 403);
            if (strlen($h) < 8 || strlen($h) > 72) blad('Hasło admina musi mieć od 8 do 72 znaków.'); ustaw('admin_haslo', password_hash($h, PASSWORD_DEFAULT)); dziennik('Ustawiono hasło admina');
        } else {
            hamulec('admin:' . ip(), 6, 900); if (!$mam || !password_verify($h, $mam)) { proba('admin:' . ip()); blad('Złe hasło.', 401); }
        }
        nowaSesja('splawik_admin', null, true, 12 * 3600); return [];
    }
    if (!jestAdmin()) blad('Zaloguj się jako admin.', 401);
    switch ($a) {
        case 'wyloguj': koniecSesji('splawik_admin'); return [];
        case 'zmienHaslo':
            $h = is_string($d['nowe'] ?? null) ? $d['nowe'] : ''; if (!password_verify(is_string($d['stare'] ?? null) ? $d['stare'] : '', $mam)) blad('Stare hasło się nie zgadza.');
            if (strlen($h) < 8 || strlen($h) > 72) blad('Hasło admina musi mieć od 8 do 72 znaków.'); ustaw('admin_haslo', password_hash($h, PASSWORD_DEFAULT)); pytaj('DELETE FROM sesje WHERE admin = 1'); nowaSesja('splawik_admin', null, true, 12 * 3600); dziennik('Zmieniono hasło admina'); return [];

        case 'stan':
            $t = microtime(true); $tyt = ustawienie('tytuly', []); $bany = array_column(pytaj('SELECT ip, czas FROM bany_ip ORDER BY czas DESC')->fetchAll(), 'czas', 'ip');
            return ['bany' => array_map(fn($i, $c) => ['ip' => (string)$i, 'czas' => (int)$c], array_keys($bany), $bany), 'gracze' => array_map(function ($g) use ($t, $bany, $tyt) { $s = json_decode((string)$g['stan'], true) ?: []; return ['id' => (int)$g['id'], 'nick' => $g['nick'], 'poziom' => (int)$g['poziom'], 'kasa' => $g['kasa'], 'online' => $g['widziany'] > $t - ONLINE_S && !$g['ban'], 'ban' => (bool)$g['ban'], 'pisze' => (bool)$g['pisze'], 'tytul' => $tyt[$g['id']] ?? '', 'czeka' => (int)$g['czeka'], 'ip' => $g['ip'], 'ileIp' => (int)$g['ile_ip'], 'banIp' => $g['ip'] !== null && isset($bany[kluczIp($g['ip'])]), 'x' => $s['x'] ?? null]; },
                    pytaj('SELECT g.*, (SELECT COUNT(*) FROM prezenty p WHERE p.gracz = g.id) AS czeka, (SELECT a.ip FROM adresy a WHERE a.gracz = g.id ORDER BY a.ostatni DESC, a.pierwszy DESC LIMIT 1) AS ip, (SELECT COUNT(*) FROM adresy a WHERE a.gracz = g.id) AS ile_ip FROM gracze g ORDER BY widziany DESC, nick LIMIT 1000')->fetchAll()),
                'eventy' => array_map(fn($q) => ['id' => (int)$q['id'], 'typ' => $q['typ'], 'dane' => json_decode($q['dane'], true), 'zostalo' => (int)($q['koniec'] - $t)], pytaj('SELECT * FROM eventy WHERE koniec > ? ORDER BY id DESC', [$t])->fetchAll()),
                'dziennik' => pytaj('SELECT czas, opis FROM dziennik ORDER BY id DESC LIMIT 25')->fetchAll(),
                'ust' => ['czat' => ustawienie('czat', 'wszyscy'), 'czat_s' => ustawienie('czat_s', 5), 'nadawca' => ustawienie('nadawca', 'Admin'), 'admin_s' => ustawienie('admin_s', 5)]];

        case 'event':
            $typ = $d['typ'] ?? ''; if (!in_array($typ, TYPY_EVENTOW, true)) blad('Nie ma takiego eventu.');
            $min = liczba($d['minuty'] ?? 5, .5, 1440, 5); $dane = czyste($d['dane'] ?? []); $opis = tekst($d['opis'] ?? $typ, 120);
            // Eventów może być dowolnie dużo naraz. Nowy zastępuje tylko taki sam (i pogodę, bo ta jest jedna)
            $t = microtime(true); foreach (pytaj('SELECT id, typ, dane FROM eventy WHERE typ = ? AND koniec > ?', [$typ, $t])->fetchAll() as $e) { $q = json_decode($e['dane'], true) ?: []; $ten = fn(string $k) => ($q[$k] ?? null) == ($dane[$k] ?? null); if (match ($typ) { 'pogoda' => true, 'wydarzenie' => $ten('id'), 'mutacja' => $ten('m'), 'wladca' => $ten('z'), 'lowy' => $ten('id') && $ten('z'), default => false }) pytaj('UPDATE eventy SET koniec = ? WHERE id = ?', [$t, (int)$e['id']]); }
            pytaj('DELETE FROM eventy WHERE koniec < ?', [microtime(true) - 86400]);
            pytaj('INSERT INTO eventy (typ, dane, koniec) VALUES (?, ?, ?)', [$typ, json_encode($dane, JSON_UNESCAPED_UNICODE), microtime(true) + $min * 60]); dziennik("Event: $opis, $min min"); return [];
        case 'stopEvent': pytaj('UPDATE eventy SET koniec = ? WHERE id = ? AND koniec > ?', [microtime(true), (int)liczba($d['id'] ?? 0, 0, 1e15, 0), microtime(true)]); dziennik('Zatrzymano event'); return [];
        case 'stopWszystko': pytaj('UPDATE eventy SET koniec = ? WHERE koniec > ?', [microtime(true), microtime(true)]); dziennik('Zatrzymano wszystkie eventy'); return [];

        case 'prezent':
            $typ = $d['typ'] ?? ''; if (!in_array($typ, TYPY_PREZENTOW, true)) blad('Nie ma takiego prezentu.');
            $l = odbiorcy($d); if (!$l) blad('Nie ma komu tego dać. Nikt nie pasuje do wyboru.'); $dane = json_encode(czyste($d['dane'] ?? []), JSON_UNESCAPED_UNICODE);
            // Enchant na konkretną wędkę dostają tylko ci, którzy ją mają
            if ($typ === 'runa' && is_int($w = $d['dane']['w'] ?? null)) { $l = array_values(array_filter($l, fn($i) => in_array($w, (json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$i]), true) ?: [])['wedki'] ?? [], true))); if (!$l) blad('Ten gracz nie ma tej wędki. Najpierw mu ją daj.'); }
            $db = baza(); $db->beginTransaction(); foreach ($l as $id) pytaj('INSERT INTO prezenty (gracz, typ, dane, czas) VALUES (?, ?, ?, ?)', [$id, $typ, $dane, time()]); $db->commit();
            $kto = count($l) <= 8 ? implode(', ', pytaj('SELECT nick FROM gracze WHERE id IN (' . implode(',', array_map('intval', $l)) . ')')->fetchAll(PDO::FETCH_COLUMN)) : count($l) . ' graczy';
            dziennik('Prezent: ' . tekst($d['opis'] ?? $typ, 120) . ' dla: ' . $kto); return ['info' => 'Wysłane do: ' . $kto];

        case 'tytul': // tytuł przy nicku to tylko ozdoba, nie daje żadnych praw
            $g = isset($d['id']) ? wiersz('SELECT id, nick FROM gracze WHERE id = ?', [(int)liczba($d['id'], 0, 1e15, 0)]) : graczNick($d); if (!$g) blad('Nie ma takiego gracza.'); $n = $d['tytul'] ?? ''; if ($n !== '' && !in_array($n, TYTULY, true)) blad('Nie ma takiego tytułu.');
            razem(function () use ($g, $n) { $l = ustawienie('tytuly', []); unset($l[$g['id']]); if ($n !== '') $l[$g['id']] = $n; ustaw('tytuly', (object)$l); }); dziennik($n === '' ? 'Zabrano tytuł: ' . $g['nick'] : 'Tytuł ' . $n . ' dla: ' . $g['nick']); return ['info' => 'Zrobione: ' . $g['nick']];

        case 'wiadomosc':
            $s = tekst($d['tekst'] ?? '', 200); $n = tekst($d['nadawca'] ?? '', 24) ?: 'Admin'; $sek = (int)liczba($d['sekundy'] ?? 5, 1, 60, 5); if ($s === '') blad('Wpisz treść wiadomości.');
            $do = ($d['kto'] ?? '') === 'jeden' ? (int)graczNick($d)['id'] : null;
            pytaj('INSERT INTO wiadomosci (gracz, do_kogo, nadawca, tekst, sekundy, czas) VALUES (NULL, ?, ?, ?, ?, ?)', [$do, $n, $s, $sek, microtime(true)]); ustaw('nadawca', $n); ustaw('admin_s', $sek); dziennik("Wiadomość od $n: $s"); return [];
        case 'pobierzZapis': // zapis gracza do pliku, razem z ostatnią odrzuconą próbą (bez hasła i adresów)
            $g = wiersz('SELECT id, nick, zapis, kontrola FROM gracze WHERE id = ?', [(int)liczba($d['id'] ?? 0, 0, 1e15, 0)]); if (!$g) blad('Nie ma takiego gracza.');
            return ['plik' => ['nick' => $g['nick'], 'pobrano' => date('Y-m-d H:i:s'), 'php' => PHP_VERSION, 'baza' => mysql() ? 'mysql' : 'sqlite', 'zapis' => json_decode((string)$g['zapis']), 'kontrola' => json_decode((string)$g['kontrola']), 'odrzut' => ustawienie('odrzut:' . $g['id']),
                'powody' => array_values(array_filter(pytaj('SELECT czas, opis FROM dziennik ORDER BY id DESC LIMIT 3000')->fetchAll(), fn($q) => str_starts_with($q['opis'], 'Odrzucony zapis: ' . $g['nick'] . ' (')))]];
        case 'wczytajZapis': // zastępuje postęp gracza kodem zapisu z gry bez konta
            $g = graczNick($d);
            $s = base64_decode(preg_replace('/\s+/', '', is_string($d['kod'] ?? null) ? $d['kod'] : ''), true); $o = $s === false ? null : json_decode($s); $z = $s === false ? null : json_decode($s, true);
            if (!is_object($o) || !is_array($z['wedki'] ?? null) || !$z['wedki']) blad('Ten kod jest niepoprawny. Skopiuj go w całości.'); if (strlen($s) > ZAPIS_MAX) blad('Zapis jest za duży.');
            $o->prez = []; $s = json_encode($o, JSON_UNESCAPED_UNICODE);
            razem(function () use ($g, $z, $s) { pytaj('UPDATE gracze SET zapis = ?, kontrola = ?, poziom = ?, kasa = ? WHERE id = ?', [$s, '{}', (int)liczba($z['poz'] ?? 1, 1, 999, 1), liczba($z['kasa'] ?? 0, 0, 1e12, 0), $g['id']]); pytaj('DELETE FROM sesje WHERE gracz = ?', [$g['id']]); });
            dziennik('Wczytano postęp dla: ' . $g['nick']); return ['info' => 'Postęp wczytany dla: ' . $g['nick'] . '. Niech zaloguje się jeszcze raz.'];
        case 'aktualizuj':
            try { wczytajAktualizacje(); return aktualizuj(!empty($d['sprawdz'])); }
            catch (Blad $e) { throw $e; } catch (Throwable $e) { error_log((string)$e); blad('PHP ' . PHP_VERSION . ': ' . $e->getMessage() . ' (' . basename($e->getFile()) . ', linia ' . $e->getLine() . ')', 500); }
        case 'czat':
            $c = $d['czat'] ?? ''; if (!in_array($c, ['nikt', 'wszyscy', 'wybrani'], true)) blad('Nieprawidłowe ustawienie.'); ustaw('czat', $c); ustaw('czat_s', (int)liczba($d['sekundy'] ?? 5, 1, 60, 5)); dziennik('Czat: pisze ' . $c); return [];

        case 'adresy': // wszystkie adresy gracza i inne konta z tych samych adresów
            $g = graczNick($d); $l = pytaj('SELECT ip, pierwszy, ostatni FROM adresy WHERE gracz = ? ORDER BY ostatni DESC LIMIT 200', [$g['id']])->fetchAll();
            return ['nick' => $g['nick'], 'adresy' => array_map(fn($a) => ['ip' => $a['ip'], 'pierwszy' => (int)$a['pierwszy'], 'ostatni' => (int)$a['ostatni'], 'ban' => zbanowaneIp($a['ip']), 'inni' => pytaj('SELECT g.nick FROM adresy a JOIN gracze g ON g.id = a.gracz WHERE a.ip = ? AND a.gracz <> ? ORDER BY g.nick LIMIT 20', [$a['ip'], $g['id']])->fetchAll(PDO::FETCH_COLUMN)], $l)];
        case 'banKonto': // ban po nicku, razem z adresami albo bez
            $g = graczNick($d); $moj = kluczIp(ip()); $n = 0; $pom = 0;
            if (!empty($d['ip'])) foreach (array_unique(array_map('kluczIp', pytaj('SELECT ip FROM adresy WHERE gracz = ?', [$g['id']])->fetchAll(PDO::FETCH_COLUMN))) as $q) { if ($q === '') continue; if ($q === $moj) { $pom++; continue; } pytaj('REPLACE INTO bany_ip (ip, czas) VALUES (?, ?)', [$q, time()]); $n++; }
            pytaj('UPDATE gracze SET ban = 1, widziany = 0 WHERE id = ?', [$g['id']]); pytaj('DELETE FROM sesje WHERE gracz = ?', [$g['id']]); dziennik('Ban: ' . $g['nick'] . ($n ? ", zbanowane adresy: $n" : ''));
            return ['info' => 'Zbanowano konto ' . $g['nick'] . ($n ? " i adresy: $n" : '') . '.' . ($pom ? ' Pominąłem twój własny adres.' : '')];
        case 'banIp':
            $q = kluczIp(tekst($d['ip'] ?? '', 60)); if ($q === '') blad('To nie jest poprawny adres IP.'); if ($q === kluczIp(ip())) blad('To twój własny adres. Zbanowałbyś sam siebie.');
            pytaj('REPLACE INTO bany_ip (ip, czas) VALUES (?, ?)', [$q, time()]); dziennik('Ban IP: ' . $q); return ['info' => 'Zbanowano adres ' . $q . '.'];
        case 'odbanIp': $q = tekst($d['ip'] ?? '', 60); pytaj('DELETE FROM bany_ip WHERE ip = ?', [str_contains($q, '/') ? $q : kluczIp($q)]); dziennik('Odbanowano IP: ' . $q); return ['info' => 'Odbanowano adres ' . $q . '.'];
        case 'gracz':
            $g = wiersz('SELECT * FROM gracze WHERE id = ?', [(int)liczba($d['id'] ?? 0, 0, 1e12, 0)]); if (!$g) blad('Nie ma takiego gracza.');
            if (isset($d['ban'])) { pytaj('UPDATE gracze SET ban = ?, widziany = 0 WHERE id = ?', [(int)(bool)$d['ban'], $g['id']]); if ($d['ban']) pytaj('DELETE FROM sesje WHERE gracz = ?', [$g['id']]); dziennik(($d['ban'] ? 'Ban: ' : 'Odbanowano: ') . $g['nick']); }
            if (isset($d['pisze'])) pytaj('UPDATE gracze SET pisze = ? WHERE id = ?', [(int)(bool)$d['pisze'], $g['id']]);
            if (isset($d['haslo'])) { $h = is_string($d['haslo']) ? $d['haslo'] : ''; if (strlen($h) < 6 || strlen($h) > 72) blad('Hasło musi mieć od 6 do 72 znaków.'); pytaj('UPDATE gracze SET haslo = ? WHERE id = ?', [password_hash($h, PASSWORD_DEFAULT), $g['id']]); pytaj('DELETE FROM sesje WHERE gracz = ?', [$g['id']]); dziennik('Nowe hasło dla: ' . $g['nick']); }
            return [];
    }
    blad('Nieznane polecenie.', 404);
});

$los = base64_encode(random_bytes(16)); $jest = jestAdmin(); $ma = (bool)ustawienie('admin_haslo');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$los'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"); header('X-Frame-Options: DENY'); header('Cache-Control: no-store'); header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spławik: panel admina</title>
<style>
:root{color-scheme:light;--papier:#fff1d2;--jasny:#ffe2ae;--ink:#10333a;--morze:#0f4c55;--koral:#ff6a4d;--zolty:#ffc83d}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
body{margin:0;background:var(--morze);color:var(--ink);font:600 16px/1.45 Nunito,"Trebuchet MS",sans-serif}
header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 20px;color:#fff}h1{margin:0 auto 0 0;font-size:24px}h2{margin:0 0 10px;font-size:20px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:14px;padding:0 20px 90px;align-items:start}
section{background:var(--papier);border-radius:14px;padding:16px}.szer{grid-column:1/-1}
label{display:grid;gap:3px;margin-bottom:10px;font-size:14px}.rzad{display:flex;gap:10px;flex-wrap:wrap}.rzad>label{flex:1 1 120px}
input,select,textarea{font:inherit;width:100%;min-height:42px;padding:8px 10px;border:2px solid #cfa85f;border-radius:9px;background:#fff;color:var(--ink)}input[type=checkbox]{width:20px;min-height:20px}
button{font:inherit;font-weight:800;min-height:42px;padding:8px 14px;border:0;border-radius:10px;background:var(--koral);color:#2a0d05;cursor:pointer}button.c{background:var(--jasny);color:var(--ink)}button:hover{filter:brightness(1.06)}
:focus-visible{outline:3px solid var(--zolty);outline-offset:2px}
.tab{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:15px}td,th{text-align:left;padding:7px 8px;border-top:1px solid #e3c88f;white-space:nowrap}td button{min-height:34px;padding:4px 10px;font-size:14px;margin-right:4px}
.on{display:inline-block;width:10px;height:10px;border-radius:9px;background:#b9a77f;margin-right:6px}.on.t{background:#2f9d57}
.kafle{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.kafle button{background:var(--jasny);color:var(--ink);text-align:left;display:grid;align-content:start;gap:2px;line-height:1.25}.kafle small{font-weight:600}.kafle button[aria-pressed=true]{background:#2f9e5b;color:#fff;box-shadow:inset 0 0 0 3px #14532d}
.ev{display:flex;justify-content:space-between;gap:10px;align-items:center;background:var(--jasny);border-radius:10px;padding:8px 10px;margin-bottom:8px}
ul{margin:0;padding:0;list-style:none;font-size:14px;max-height:260px;overflow:auto}li{padding:4px 0;border-top:1px solid #ecd6a6;overflow-wrap:anywhere}
#info{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#10333a;color:#fff;border-radius:11px;padding:10px 18px;max-width:92vw}#info.zle{background:#a8241c}
.wejscie{max-width:380px;margin:12vh auto 0}
</style></head><body>
<?php if (!$jest): ?>
<main style="display:block"><section class="wejscie"><h2><?= $ma ? 'Panel admina' : 'Ustaw hasło admina' ?></h2>
<?php if (!$ma && !lokalnie()): ?><p>Hasło admina nie jest jeszcze ustawione. Otwórz tę stronę jako localhost na komputerze, na którym działa serwer.</p>
<?php else: ?><form id="log"><label>Hasło<input type="password" name="haslo" required minlength="<?= $ma ? 1 : 8 ?>" maxlength="72" autocomplete="<?= $ma ? 'current-password' : 'new-password' ?>" autofocus></label><button><?= $ma ? 'Wejdź' : 'Ustaw i wejdź' ?></button></form><?php endif ?></section></main>
<div id="info" role="status" hidden></div>
<script nonce="<?= $los ?>">
const f = document.getElementById('log'); if (f) f.onsubmit = async e => { e.preventDefault(); const o = await (await fetch('admin.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Splawik': '1' }, body: JSON.stringify({ a: '<?= $ma ? 'zaloguj' : 'ustawHaslo' ?>', haslo: f.haslo.value }) })).json(); if (o.ok) location.reload(); else { const i = document.getElementById('info'); i.textContent = o.blad; i.className = 'zle'; i.hidden = false; } };
</script>
<?php else: ?>
<header><h1>Spławik: panel admina</h1><b id="ile"></b><button class="c" id="wyloguj">Wyloguj</button></header>
<main>
<section class="szer"><h2>Wydarzenia</h2><p>Kliknij, żeby włączyć. Kliknij jeszcze raz, żeby wyłączyć. Możesz włączyć ile chcesz naraz, bonusy się sumują.</p>
  <div class="rzad"><label>Na ile minut<input id="wMin" type="number" min="0.5" max="1440" step="0.5" value="5"></label><label>Szukaj<input id="wSzukaj" type="search"></label></div>
  <h2>Eventy admina</h2><div class="kafle" id="wAdmin"></div><h2 style="margin-top:14px">Zwykłe wydarzenia</h2><div class="kafle" id="wZwykle"></div></section>
<section><h2>Inne eventy</h2>
  <label>Rodzaj<select id="eTyp"><option value="mutacja">Mutacja dla wszystkich</option><option value="szczescie">Szczęście (własna liczba)</option><option value="mnoznik">Mnożniki</option><option value="lowy">Wielkie Łowy (bestia)</option><option value="wladca">Władca łowiska</option><option value="pogoda">Pogoda</option></select></label>
  <div id="ePola"></div><label>Ile minut<input id="eMin" type="number" min="0.5" max="1440" step="0.5" value="5"></label><button id="eStart">Odpal event</button>
  <h2 style="margin-top:18px">Teraz działa</h2><div id="eLista"></div><button class="c" id="eStop">Zatrzymaj wszystkie</button></section>
<section><h2>Rozdaj</h2>
  <div class="rzad"><label>Kto dostaje<select id="pKto"><option value="online">Wszyscy online</option><option value="losowi">Losowi z online</option><option value="jeden">Jeden gracz</option><option value="wszyscy">Wszystkie konta</option></select></label><label id="pIluL" hidden>Ilu losowych<input id="pIlu" type="number" min="1" max="500" value="1"></label><label id="pGraczL" hidden>Nick gracza<input id="pGracz" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
  <label>Co<select id="pTyp"><option value="wedka">Wędka</option><option value="mapa">Mapa</option><option value="kompan">Kompan (pet)</option><option value="nastepna">Ryba przy następnym rzucie</option><option value="ryba">Ryba od razu do siatki</option><option value="kasa">Monety</option><option value="poziom">Poziomy</option><option value="xp">Doświadczenie</option><option value="perki">Punkty perków</option><option value="perk">Konkretny perk</option><option value="ulepszenie">Ulepszenie wędki</option><option value="runa">Enchant (runa) na wędkę</option><option value="lodz">Łódź</option><option value="stroj">Strój</option><option value="przyneta">Przynęty</option><option value="danie">Danie</option><option value="relikt">Relikt</option><option value="puchar">Puchar</option><option value="nurkowanie">Sprzęt do nurkowania</option><option value="akwarium">Miejsca w akwarium</option><option value="fabula">Quest: rozdziały fabuły</option><option value="zlecenia">Quest: obecne zlecenia</option><option value="skarb">Mapa skarbu</option><option value="listy">List z butelki</option><option value="zguby">Zguba do Gabloty</option><option value="zwierzaki">Zwierzak do Albumu</option><option value="znaczki">Znaczki do albumu</option><option value="wyprawa">Quest: wyprawa po wędkę</option><option value="atlas">Indeks: ryba w Atlasie</option><option value="muty">Indeks: mutacja w Kolekcji</option><option value="fala">Nowa Fala (bonusy)</option><option value="komplet">WSZYSTKO naraz</option></select></label>
  <div id="pPola"></div><button id="pDaj">Rozdaj</button></section>
<section><h2>Wiadomość na ekranie</h2>
  <div class="rzad"><label>Od kogo<input id="wOd" maxlength="24"></label><label>Znika po (sekundy)<input id="wSek" type="number" min="1" max="60"></label></div>
  <div class="rzad"><label>Do kogo<select id="wKto"><option value="wszyscy">Wszyscy</option><option value="jeden">Jeden gracz</option></select></label><label id="wGraczL" hidden>Nick gracza<input id="wGracz" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
  <label>Treść<textarea id="wTekst" maxlength="200" rows="3"></textarea></label><button id="wWyslij">Wyślij</button>
  <h2 style="margin-top:18px">Czat graczy</h2><div class="rzad"><label>Kto może pisać<select id="cKto"><option value="nikt">Nikt, tylko admin</option><option value="wybrani">Wybrani gracze</option><option value="wszyscy">Wszyscy</option></select></label><label>Znika po (sekundy)<input id="cSek" type="number" min="1" max="60"></label></div><button id="cZapisz">Zapisz czat</button></section>
<section class="szer"><div class="rzad" style="justify-content:space-between;align-items:center"><h2>Gracze</h2><button class="c" id="gChowaj" aria-expanded="true" aria-controls="gCalosc">Schowaj</button></div><div id="gCalosc"><label>Szukaj<input id="szukaj" type="search"></label><div class="tab"><table><thead><tr><th>Nick</th><th>Poziom</th><th>Monety</th><th>Łowisko</th><th>Ostatnie IP</th><th>Czekające prezenty</th><th></th></tr></thead><tbody id="gracze"></tbody></table></div><div id="adresy" hidden></div></div></section>
<section><h2>Bany</h2><label>Nick gracza<input id="bNick" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button id="bKonto">Zbanuj konto</button> <button id="bWszystko">Konto i wszystkie jego IP</button>
  <label style="margin-top:14px">Adres IP<input id="bIp" maxlength="60" autocomplete="off" spellcheck="false"></label><button id="bAdres">Zbanuj IP</button>
  <h2 style="margin-top:18px">Zbanowane adresy</h2><div id="bLista"></div></section>
<section><h2>Wczytaj postęp graczowi</h2><p>Wklej kod zapisu z gry bez konta. Obecny postęp tego gracza zostanie zastąpiony.</p><label>Nick gracza<input id="zGracz" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>Kod zapisu<textarea id="zKod" rows="3" spellcheck="false"></textarea></label><button id="zWczytaj">Wczytaj postęp</button></section>
<section><h2>Aktualizacja gry</h2><p id="aInfo" role="status">Pobiera najnowszą wersję z GitHuba. Konta i postęp graczy zostają.</p><button class="c" id="aSprawdz">Sprawdź</button> <button id="aStart">Zaktualizuj do najnowszej</button></section>
<section><h2>Dziennik</h2><ul id="dziennik"></ul></section>
<section><h2>Zmień hasło admina</h2><form id="zmiana"><label>Stare hasło<input type="password" name="stare" required autocomplete="current-password"></label><label>Nowe hasło<input type="password" name="nowe" required minlength="8" maxlength="72" autocomplete="new-password"></label><button>Zmień</button></form></section>
</main><div id="info" role="status" hidden></div>
<?php foreach (['dane', 'dane2', 'dane3', 'rysunki', 'dane4', 'dane5', 'dane6', 'dane7', 'pokazy', 'wyglad', 'dane8', 'dane9', 'dane10', 'dane11', 'dane12', 'dane13'] as $p) echo "<script src=\"$p.js?v=" . @filemtime(__DIR__ . "/$p.js") . "\"></script>\n"; ?>
<script src="panel.js?v=<?= @filemtime(__DIR__ . '/panel.js') ?>"></script>
<script nonce="<?= $los ?>">
// Aktualizacja działa sama, bez panel.js, i zawsze pokazuje wynik albo dokładny błąd
{
  const q = i => document.getElementById(i), b = [q('aSprawdz'), q('aStart')], pisz = (s, zle) => { q('aInfo').textContent = s; q('aInfo').style.color = zle ? '#a8241c' : ''; };
  const start = async sprawdz => {
    for (const x of b) x.disabled = true; pisz(sprawdz ? 'Sprawdzam...' : 'Pobieram nową wersję. To może potrwać do minuty...');
    try {
      const r = await fetch('admin.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Splawik': '1' }, body: JSON.stringify({ a: 'aktualizuj', sprawdz }) }), t = await r.text(); let o;
      try { o = JSON.parse(t); } catch { throw new Error('Hosting zwrócił błąd ' + r.status + ': ' + (t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) || 'pusta odpowiedź')); }
      if (!o.ok) throw new Error(o.blad); pisz(o.info); if (o.gotowe) { pisz(o.info + ' Odświeżam panel...'); setTimeout(() => location.reload(), 2500); return; }
    } catch (e) { pisz('Nie udało się: ' + e.message, true); }
    for (const x of b) x.disabled = false;
  };
  b[0].onclick = () => start(true); b[1].onclick = () => start(false);
}
</script>
<?php endif ?>
</body></html>
