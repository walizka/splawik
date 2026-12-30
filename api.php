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
    if (!preg_match('/^[\p{L}\p{N}_-]{3,16}$/u', $n)) blad('Nick musi mieć od 3 do 16 liter lub cyfr.');
    if (strlen($h) < 6 || strlen($h) > 72) blad('Hasło musi mieć od 6 do 72 znaków.');
    return [$n, $h];
}
function otworzKarte(int $id): array {
    $k = bin2hex(random_bytes(12)); pytaj('UPDATE gracze SET karta = ? WHERE id = ?', [$k, $id]); $g = wiersz('SELECT * FROM gracze WHERE id = ?', [$id]);
    return ['zalogowany' => true, 'id' => $id, 'nick' => $g['nick'], 'karta' => $k, 'zapis' => $g['zapis'] ? json_decode($g['zapis']) : null, 'od' => (int)wartosc('SELECT COALESCE(MAX(id), 0) FROM wiadomosci')];
}

obsluz(function (array $d): array {
    switch ($d['a'] ?? '') {
        case 'rejestruj':
            hamulec('nowe:' . ip(), 10, 3600); [$n, $h] = nickHaslo($d);
            try { pytaj('INSERT INTO gracze (nick, klucz, haslo, utworzony) VALUES (?, ?, ?, ?)', [$n, mb_strtolower($n), password_hash($h, PASSWORD_DEFAULT), time()]); }
            catch (PDOException $e) { if ($e->getCode() === '23000') blad('Ten nick jest już zajęty.'); throw $e; }
            proba('nowe:' . ip()); $id = (int)baza()->lastInsertId(); nowaSesja('splawik_gracz', $id, false, 30 * 86400); return otworzKarte($id);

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
            $db = baza(); $db->beginTransaction();
            pytaj('UPDATE gracze SET zapis = ?, poziom = ?, kasa = ? WHERE id = ?', [$s, (int)liczba($z['poz'] ?? 1, 1, 999, 1), liczba($z['kasa'] ?? 0, 0, 1e12, 0), $g['id']]);
            foreach (array_slice(is_array($d['odebrane'] ?? null) ? $d['odebrane'] : [], 0, 300) as $i) if (is_int($i)) pytaj('DELETE FROM prezenty WHERE id = ? AND gracz = ?', [$i, $g['id']]);
            $db->commit(); return [];

        case 'stan':
            $g = gracz(); karta($g, $d); $t = microtime(true); $p = is_array($d['stan'] ?? null) ? $d['stan'] : [];
            $stan = ['x' => round(liczba($p['x'] ?? 0, -2000, 80000, 0), 1), 'kier' => ($p['kier'] ?? 1) === -1 ? -1 : 1, 'tryb' => ($p['tryb'] ?? '') === 'lodz' ? 'lodz' : 'lad', 'wyspa' => (int)liczba($p['wyspa'] ?? 0, 0, 200, 0),
                'lodz' => (int)liczba($p['lodz'] ?? 0, 0, 999, 0), 'wedka' => (int)liczba($p['wedka'] ?? 0, 0, 9999, 0), 'stroj' => tekst($p['stroj'] ?? '', 30), 'kompan' => tekst($p['kompan'] ?? '', 30),
                'st' => tekst($p['st'] ?? '', 10), 'hx' => isset($p['hx']) ? round(liczba($p['hx'], -2000, 80000, 0), 1) : null, 'poz' => (int)liczba($p['poz'] ?? 1, 1, 999, 1)];
            pytaj('UPDATE gracze SET stan = ?, widziany = ? WHERE id = ?', [json_encode($stan, JSON_UNESCAPED_UNICODE), $t, $g['id']]);
            $inni = array_map(fn($q) => ['id' => (int)$q['id'], 'nick' => $q['nick']] + (json_decode((string)$q['stan'], true) ?: []), pytaj('SELECT id, nick, stan FROM gracze WHERE widziany > ? AND id <> ? AND ban = 0 AND stan IS NOT NULL ORDER BY id LIMIT 200', [$t - ONLINE_S, $g['id']])->fetchAll());
            $wiad = pytaj('SELECT id, gracz, nadawca, tekst, sekundy FROM wiadomosci WHERE id > ? AND czas > ? AND (do_kogo IS NULL OR do_kogo = ?) ORDER BY id LIMIT 30', [(int)liczba($d['od'] ?? 0, 0, 1e15, 0), $t - 60, $g['id']])->fetchAll();
            $ev = array_map(fn($q) => ['id' => (int)$q['id'], 'typ' => $q['typ'], 'dane' => json_decode($q['dane'], true), 'zostalo' => round($q['koniec'] - $t, 1)], pytaj('SELECT * FROM eventy WHERE koniec > ? ORDER BY id', [$t])->fetchAll());
            $pr = array_map(fn($q) => ['id' => (int)$q['id'], 'typ' => $q['typ'], 'dane' => json_decode($q['dane'], true)], pytaj('SELECT id, typ, dane FROM prezenty WHERE gracz = ? ORDER BY id LIMIT 50', [$g['id']])->fetchAll());
            return ['gracze' => $inni, 'wiadomosci' => $wiad, 'eventy' => $ev, 'prezenty' => $pr, 'czat' => mozePisac($g)];

        case 'czat':
            $g = gracz(); karta($g, $d); if (!mozePisac($g)) blad('Czat jest teraz wyłączony.', 403);
            $s = tekst($d['tekst'] ?? '', 120); if ($s === '') blad('Napisz coś.');
            hamulec('czat:' . $g['id'], 5, 10); proba('czat:' . $g['id']);
            pytaj('INSERT INTO wiadomosci (gracz, nadawca, tekst, sekundy, czas) VALUES (?, ?, ?, ?, ?)', [$g['id'], $g['nick'], $s, (int)ustawienie('czat_s', 5), microtime(true)]); pytaj('DELETE FROM wiadomosci WHERE czas < ?', [time() - 86400]); return [];
    }
    blad('Nieznane polecenie.', 404);
});

function mozePisac(array $g): bool { return match (ustawienie('czat', 'nikt')) { 'wszyscy' => true, 'wybrani' => (bool)$g['pisze'], default => false }; }
