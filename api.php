<?php
// Serwer gry: konta, zapis, gracze online, prezenty, eventy i wiadomości.
declare(strict_types=1);
require __DIR__ . '/serwer/baza.php';

function gracz(): array {
    $s = sesja('splawik_gracz'); $g = $s && $s['gracz'] ? wiersz('SELECT * FROM gracze WHERE id = ?', [$s['gracz']]) : null;
    if (!$g) blad('Zaloguj się.', 401);
    if ($g['ban']) blad('To konto jest zablokowane.', 403);
    return $g;
}
function karta(array $g, array $d): void { if (!hash_equals((string)$g['karta'], tekst($d['karta'] ?? '', 40))) blad('Gra działa w innej karcie albo na innym urządzeniu.', 409); }
function nickHaslo(array $d): array {
    $n = tekst($d['nick'] ?? '', 40); $h = is_string($d['haslo'] ?? null) ? $d['haslo'] : '';
    if (!preg_match('/^[\p{L}\p{N}_-]{1,16}$/u', $n)) blad('Nick musi mieć od 1 do 16 liter lub cyfr.');
    if (strlen($h) < 6 || strlen($h) > 72) blad('Hasło musi mieć od 6 do 72 znaków.');
    return [$n, $h];
}
function otworzKarte(int $id): array {
    $k = bin2hex(random_bytes(12)); [$g, $l] = razem(function () use ($k, $id) { $g = wiersz('SELECT * FROM gracze WHERE id = ?' . (mysql() ? ' FOR UPDATE' : ''), [$id]); $q = json_decode((string)$g['kontrola'], true) ?: []; $l = losy($q, zegar()); $q['dzN'] = 0; pytaj('UPDATE gracze SET karta = ?, kontrola = ? WHERE id = ?', [$k, json_encode($q), $id]); return [$g, $l]; }); zapiszAdres($id);
    return ['zalogowany' => true, 't' => microtime(true), 'tytuly' => (object)ustawienie('tytuly', []), 'id' => $id, 'nick' => $g['nick'], 'karta' => $k, 'hid' => (int)((json_decode((string)$g['kontrola'], true) ?: [])['hid'] ?? 0), 'losy' => $l, 'zapis' => $g['zapis'] ? json_decode($g['zapis']) : null, 'czat' => array_reverse(pytaj('SELECT gracz, nadawca, tekst FROM wiadomosci WHERE gracz IS NOT NULL ORDER BY id DESC LIMIT 40')->fetchAll()), 'od' => (int)wartosc('SELECT COALESCE(MAX(id), 0) FROM wiadomosci')];
}

obsluz(function (array $d): array {
    if (zbanowaneIp(ip())) blad('Dostęp z tego adresu jest zablokowany.', 403);
    wycofaj();
    switch ($d['a'] ?? '') {
        case 'rejestruj':
            hamulec('nowe:' . ip(), 10, 3600); [$n, $h] = nickHaslo($d);
            try { pytaj('INSERT INTO gracze (nick, klucz, haslo, utworzony) VALUES (?, ?, ?, ?)', [$n, mb_strtolower($n), password_hash($h, PASSWORD_DEFAULT), time()]); $id = (int)baza()->lastInsertId(); }
            catch (PDOException $e) { if ($e->getCode() === '23000') blad('Ten nick jest już zajęty.'); throw $e; }
            proba('nowe:' . ip()); nowaSesja('splawik_gracz', $id, false, 30 * 86400); return otworzKarte($id);

        case 'zaloguj':
            [$n, $h] = nickHaslo($d); $kl = 'log:' . ip() . ':' . mb_strtolower($n); hamulec($kl, 8, 600); hamulec('log:' . ip(), 40, 600);
            $g = wiersz('SELECT * FROM gracze WHERE klucz = ?', [mb_strtolower($n)]);
            // Dla nieznanego nicku też liczymy skrót, żeby czas odpowiedzi nie zdradzał, kto ma konto
            if (!$g) password_hash($h, PASSWORD_DEFAULT);
            if (!$g || !password_verify($h, $g['haslo'])) { proba($kl); proba('log:' . ip()); blad('Zły nick albo hasło.', 401); }
            if ($g['ban']) blad('To konto jest zablokowane.', 403);
            nowaSesja('splawik_gracz', (int)$g['id'], false, 30 * 86400); return otworzKarte((int)$g['id']);

        case 'ja':
            $s = sesja('splawik_gracz'); if (!$s || !$s['gracz'] || wartosc('SELECT ban FROM gracze WHERE id = ?', [$s['gracz']])) return ['zalogowany' => false];
            return otworzKarte((int)$s['gracz']);

        case 'wyloguj':
            $s = sesja('splawik_gracz'); if ($s && $s['gracz']) pytaj('UPDATE gracze SET widziany = 0 WHERE id = ?', [$s['gracz']]);
            koniecSesji('splawik_gracz'); return [];

        case 'zapisz':
            $g = gracz(); karta($g, $d); $z = $d['zapis'] ?? null;
            if (!is_array($z) || !is_array($z['wedki'] ?? null)) blad('Nieprawidłowy zapis.');
            // Dekodujemy jeszcze raz bez tablic, żeby puste {} nie zamieniło się w []
            $s = json_encode(json_decode((string)file_get_contents('php://input'))->zapis, JSON_UNESCAPED_UNICODE); if ($s === false || strlen($s) > ZAPIS_MAX) blad('Zapis jest za duży.', 413);
            $t = microtime(true); $odeb = array_values(array_unique(array_filter(array_slice(is_array($d['odebrane'] ?? null) ? $d['odebrane'] : [], 0, 300), 'is_int')));
            $pak = null; // to, co trafiło do kontroli: przy odrzuceniu admin może pobrać to z panelu
            try {
                $losy = razem(function () use ($g, $d, $z, $s, $t, $odeb, &$pak) {
                    $g = wiersz('SELECT * FROM gracze WHERE id = ?' . (mysql() ? ' FOR UPDATE' : ''), [$g['id']]); karta($g, $d); $k = json_decode((string)$g['kontrola'], true) ?: [];
                    if ((int)($k['hid'] ?? 0) !== (int)liczba($d['hid'] ?? 0, 0, 1e15, 0)) blad('Chwila, kończymy handel.', 425);
                    $pr = []; foreach ($odeb as $i) if ($p = wiersz('SELECT * FROM prezenty WHERE id = ? AND gracz = ?', [$i, $g['id']])) { $pr[] = ['id' => (int)$p['id'], 'typ' => $p['typ'], 'dane' => json_decode($p['dane'], true) ?: []]; pytaj('DELETE FROM prezenty WHERE id = ?', [$i]); }
                    $ev = array_map(fn($q) => ['typ' => $q['typ'], 'dane' => json_decode($q['dane'], true) ?: []], pytaj('SELECT typ, dane FROM eventy WHERE koniec > ?', [($k['real'] ?? $t) - 120])->fetchAll());
                    // Gdy odpowiedź serwera zginęła po drodze, gra wysyła te same wpisy jeszcze raz. Już policzone pomijamy.
                    $dz = is_array($d['dziennik'] ?? null) ? array_values($d['dziennik']) : []; $dzOd = is_int($d['dzOd'] ?? null) && $d['dzOd'] >= 0 ? $d['dzOd'] : null; $dzN = $dzOd === null ? null : max((int)($k['dzN'] ?? 0), $dzOd + count($dz)); if ($dzOd !== null) $dz = array_slice($dz, max(0, (int)($k['dzN'] ?? 0) - $dzOd));
                    $stary = $g['zapis'] ? json_decode($g['zapis'], true) : null; $losDo = (int)liczba($d['losDo'] ?? 0, 0, 1e15, 0); $hol = is_array($d['hol'] ?? null) ? $d['hol'] : []; $teraz = zegar(); $pak = ['stary' => $stary, 'nowy' => $z, 'dziennik' => $dz, 'losDo' => $losDo, 'hol' => $hol, 'prezenty' => $pr, 'eventy' => $ev, 'kontrola' => $k, 'zegar' => $teraz];
                    sprawdzZapis($stary, $z, $dz, $losDo, $hol, $pr, $ev, $k, $teraz); if ($dzN !== null) $k['dzN'] = $dzN; $k['real'] = $t; $l = losy($k, zegar()); dolozPolow((int)$g['id'], $k['sw'] ?? []); dolozTurg((int)$g['id'], $k['sw'] ?? []); unset($k['sw']);
                    pytaj('UPDATE gracze SET zapis = ?, kontrola = ?, poziom = ?, kasa = ? WHERE id = ?', [$s, json_encode($k), (int)liczba($z['poz'] ?? 1, 1, 999, 1), liczba($z['kasa'] ?? 0, 0, 1e12, 0), $g['id']]); return $l;
                });
            } catch (Oszustwo $e) {
                dziennik('Odrzucony zapis: ' . $g['nick'] . ' (' . $e->getMessage() . ')'); try { ustaw('odrzut:' . $g['id'], ['czas' => time(), 'powod' => $e->getMessage()] + ($pak ?? [])); } catch (Throwable $x) { error_log((string)$x); } blad('Serwer odrzucił zapis, bo coś się w nim nie zgadza. Powód: ' . $e->getMessage(), 422);
            }
            return ['losy' => $losy];

        case 'stan':
            $g = gracz(); karta($g, $d); $t = microtime(true); $p = is_array($d['stan'] ?? null) ? $d['stan'] : [];
            $stan = ['x' => round(liczba($p['x'] ?? 0, -2000, 200000, 0), 1), 'kier' => ($p['kier'] ?? 1) === -1 ? -1 : 1, 'tryb' => ($p['tryb'] ?? '') === 'lodz' ? 'lodz' : 'lad', 'wyspa' => (int)liczba($p['wyspa'] ?? 0, 0, 200, 0),
                'lodz' => (int)liczba($p['lodz'] ?? 0, 0, 999, 0), 'wedka' => (int)liczba($p['wedka'] ?? 0, 0, 9999, 0), 'stroj' => tekst($p['stroj'] ?? '', 30), 'kompan' => tekst($p['kompan'] ?? '', 30),
                'st' => tekst($p['st'] ?? '', 10), 'hx' => isset($p['hx']) ? round(liczba($p['hx'], -2000, 200000, 0), 1) : null, 'poz' => (int)liczba($p['poz'] ?? 1, 1, 999, 1), 'pas' => (int)liczba($p['pas'] ?? 0, 0, 1e15, 0), 'moc' => round(liczba($p['moc'] ?? 1, 1, 9, 1), 1), 'disco' => (int)liczba($p['disco'] ?? 0, 0, 8, 0), 'ef' => []];
            $stan['gest'] = tekst($p['gest'] ?? '', 10); $stan['pacz'] = (int)liczba($p['pacz'] ?? 0, 0, 2, 0); $stan['wiec'] = []; foreach (array_slice(is_array($p['wiec'] ?? null) ? $p['wiec'] : [], 0, 3) as $q) if (is_numeric($q)) $stan['wiec'][] = (int)liczba($q, -2000, 200000, 0);
            foreach (array_slice(is_array($p['ef'] ?? null) ? $p['ef'] : [], 0, 6) as $q) if (is_array($q) && is_string($q[1] ?? null)) $stan['ef'][] = [(int)liczba($q[0] ?? 0, 0, 1e12, 0), tekst($q[1], 20), (int)liczba($q[2] ?? 0, 0, 9, 0)];
            pytaj('UPDATE gracze SET stan = ?, widziany = ? WHERE id = ?', [json_encode($stan, JSON_UNESCAPED_UNICODE), $t, $g['id']]); zapiszAdres((int)$g['id']);
            swiat($t); $inni = array_map(fn($q) => ['id' => (int)$q['id'], 'nick' => $q['nick'], 'wiek' => round($t - $q['widziany'], 2)] + (json_decode((string)$q['stan'], true) ?: []), pytaj('SELECT id, nick, stan, widziany FROM gracze WHERE widziany > ? AND id <> ? AND ban = 0 AND stan IS NOT NULL ORDER BY id LIMIT 200', [$t - ONLINE_S, $g['id']])->fetchAll());
            $wiad = pytaj('SELECT id, gracz, nadawca, tekst, sekundy FROM wiadomosci WHERE id > ? AND czas > ? AND (do_kogo IS NULL OR do_kogo = ?) ORDER BY id LIMIT 30', [(int)liczba($d['od'] ?? 0, 0, 1e15, 0), $t - 60, $g['id']])->fetchAll();
            $wsz = pytaj('SELECT * FROM eventy WHERE koniec > ? ORDER BY id', [$t - 300])->fetchAll();
            $ev = array_map(fn($q) => ['id' => (int)$q['id'], 'typ' => $q['typ'], 'dane' => json_decode($q['dane'], true), 'zostalo' => round($q['koniec'] - $t, 1)], array_filter($wsz, fn($q) => $q['koniec'] > $t)); $ev = array_values($ev);
            $zl = []; foreach ($wsz as $q) if (!empty(($c = json_decode($q['dane'], true) ?: [])['kto'])) $zl[] = ['id' => (int)$q['id'], 'typ' => $q['typ'], 'kto' => $c['kto'], 'nick' => $c['nick'] ?? '', 'co' => $c['id'] ?? '', 'z' => $c['z'] ?? 0, 'temu' => round($t - $q['koniec'], 1)];
            $pr = array_map(fn($q) => ['id' => (int)$q['id'], 'typ' => $q['typ'], 'dane' => json_decode($q['dane'], true)], pytaj('SELECT id, typ, dane FROM prezenty WHERE gracz = ? ORDER BY id LIMIT 50', [$g['id']])->fetchAll());
            return ['t' => microtime(true), 'gracze' => $inni, 'wiadomosci' => $wiad, 'eventy' => $ev, 'zlapane' => $zl, 'prezenty' => $pr, 'czat' => mozePisac($g), 'handel' => widokHandlu((int)$g['id']), 'wynik' => wynikHandlu($g, $d['hid'] ?? 0), 'tytuly' => (object)ustawienie('tytuly', []), 'polow' => widokPolowu((int)$g['id']), 'turg' => widokTurg((int)$g['id']), 'prognoza' => prognoza(microtime(true))];

        case 'ranking': gracz(); return ranking();
        case 'zaczep': $g = gracz(); karta($g, $d); return zaczep((int)$g['id'], (int)liczba($d['nr'] ?? 0, 0, 1e15, 0));
        case 'upoluj': $g = gracz(); karta($g, $d); return upoluj((int)$g['id'], (int)liczba($d['nr'] ?? 0, 0, 1e15, 0));
        case 'handel': $g = gracz(); karta($g, $d); return handel($g, $d);
        case 'rynek': $g = gracz(); karta($g, $d); return rynek($g, $d);

        case 'czat':
            $g = gracz(); karta($g, $d); if (!mozePisac($g)) blad('Czat jest teraz wyłączony.', 403);
            $s = tekst($d['tekst'] ?? '', 120); if ($s === '') blad('Napisz coś.');
            hamulec('czat:' . $g['id'], 5, 10); proba('czat:' . $g['id']);
            pytaj('INSERT INTO wiadomosci (gracz, nadawca, tekst, sekundy, czas) VALUES (?, ?, ?, ?, ?)', [$g['id'], $g['nick'], $s, (int)ustawienie('czat_s', 5), microtime(true)]); pytaj('DELETE FROM wiadomosci WHERE czas < ?', [time() - 86400]); return [];
    }
    blad('Nieznane polecenie.', 404);
});

function mozePisac(array $g): bool { return match (ustawienie('czat', 'wszyscy')) { 'wszyscy' => true, 'wybrani' => (bool)$g['pisze'], default => false }; }
