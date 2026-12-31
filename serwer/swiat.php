<?php
// Wspólny świat: pogodę, wydarzenia, władców i Wielkie Łowy losuje serwer, więc wszyscy mają to samo.
declare(strict_types=1);

const WLADCA_T = 240; const LOWY_T = 360; const HOL_T = 600; // ile sekund czekają na graczy
function losWag(array $wagi): string { $r = random_int(0, 999999) / 1e6 * array_sum($wagi); foreach ($wagi as $k => $w) if (($r -= $w) <= 0) return (string)$k; return (string)array_key_last($wagi); }
/** Początek holu bestii albo władcy: kto zaczął, zanim ktoś inny ją wyłowił, może dokończyć walkę. */
function zaczep(int $gracz, int $nr): array {
    return razem(function () use ($gracz, $nr) {
        $fu = mysql() ? ' FOR UPDATE' : ''; $t = microtime(true); $e = wiersz("SELECT * FROM eventy WHERE id = ?$fu", [$nr]); if (!$e || !in_array($e['typ'], ['lowy', 'wladca'], true)) return ['moze' => false];
        if ($e['koniec'] < $t - 5) return ['moze' => false]; // 5 s zapasu na wolne łącze; złowienie też skraca koniec
        $k = json_decode((string)wiersz("SELECT kontrola FROM gracze WHERE id = ?$fu", [$gracz])['kontrola'], true) ?: [];
        $k['zaczep'] = array_slice(array_filter($k['zaczep'] ?? [], fn($c) => $c > $t - HOL_T) + [$nr => $t], -10, null, true);
        pytaj('UPDATE gracze SET kontrola = ? WHERE id = ?', [json_encode($k), $gracz]); return ['moze' => true];
    });
}
/** Mutacja i rozmiar bestii. Losuje serwer, a wynik czeka w kontroli gracza razem ze zgodą. */
function losBestii(float $t): array {
    $G = gra(); $m = random_int(1, 100) <= $G['bestiaMut'] ? losWag(array_filter(array_map(fn($q) => $q['w'] === null ? $q['waga'] : 0, $G['mutacje']))) : null;
    foreach (pytaj("SELECT dane FROM eventy WHERE typ = 'mutacja' AND koniec > ?", [$t])->fetchAll(PDO::FETCH_COLUMN) as $d) { $q = json_decode($d, true) ?: []; if (isset($G['mutacje'][$q['m'] ?? '']) && random_int(1, 100) <= (float)($q['szansa'] ?? 0)) $m = $q['m']; }
    return [$m, random_int(1, 100) <= $G['bestiaOlb']];
}
/** Wygrana walka: dostaje ją pierwszy i każdy, kto już wtedy holował (zaczep). Zgoda czeka w kontroli gracza na zapis. */
function upoluj(int $gracz, int $nr): array {
    return razem(function () use ($gracz, $nr) {
        $fu = mysql() ? ' FOR UPDATE' : ''; $t = microtime(true); $e = wiersz("SELECT * FROM eventy WHERE id = ?$fu", [$nr]); if (!$e || !in_array($e['typ'], ['lowy', 'wladca'], true)) return ['moje' => false];
        $q = json_decode($e['dane'], true) ?: []; $kto = $q['kto'] ?? 0; if ($kto === $gracz) { $u = (json_decode((string)wartosc('SELECT kontrola FROM gracze WHERE id = ?', [$gracz]), true) ?: [])['upol'][$nr] ?? []; return ['moje' => true, 'm' => $u[3] ?? null, 'o' => $u[4] ?? false]; }
        $g = wiersz("SELECT nick, kontrola FROM gracze WHERE id = ?$fu", [$gracz]); $k = json_decode((string)$g['kontrola'], true) ?: [];
        if (isset($k['upol'][$nr])) return ['moje' => true, 'm' => $k['upol'][$nr][3] ?? null, 'o' => $k['upol'][$nr][4] ?? false]; $holuje = ($k['zaczep'][$nr] ?? 0) > $t - HOL_T; if ($kto && !$holuje) return ['moje' => false, 'kto' => $q['nick'] ?? ''];
        if (!$holuje && $e['koniec'] < $t - 240) return ['moje' => false]; // walka mogła się przeciągnąć po czasie
        $z = (int)($q['z'] ?? 0); $f = $e['typ'] === 'lowy' ? (string)($q['id'] ?? '') : (string)array_key_first(array_filter(gra()['wladcy'], fn($w) => $w['z'] === $z));
        unset($k['zaczep'][$nr]); $k['upol'] = array_slice(($k['upol'] ?? []) + [$nr => [$f, $z, 0, ...($los = $e['typ'] === 'lowy' ? losBestii($t) : [null, false])]], -20, null, true);
        if (!$kto) pytaj('UPDATE eventy SET dane = ?, koniec = ? WHERE id = ?', [json_encode($q + ['kto' => $gracz, 'nick' => $g['nick']], JSON_UNESCAPED_UNICODE), min((float)$e['koniec'], $t), $nr]);
        pytaj('UPDATE gracze SET kontrola = ? WHERE id = ?', [json_encode($k), $gracz]); return ['moje' => true, 'm' => $los[0], 'o' => $los[1]];
    });
}
/** Zabiera wycofane wędki ze wszystkich kont, raz. Zwrot (z ulepszeniami) i dodatek idą jako prezenty. */
function wycofaj(): void {
    $l = array_keys(gra()['wycofane'] ?? []); if (!array_diff($l, ustawienie('wycofane', []))) return;
    razem(function () use ($l) {
        if (mysql()) { pytaj("INSERT IGNORE INTO ustawienia (klucz, wartosc) VALUES ('wycofane', '[]')"); wiersz("SELECT wartosc FROM ustawienia WHERE klucz = 'wycofane' FOR UPDATE"); }
        $byly = ustawienie('wycofane', []); $nowe = array_diff($l, $byly); if (!$nowe) return; $ile = 0;
        foreach (pytaj('SELECT id FROM gracze WHERE zapis IS NOT NULL')->fetchAll(PDO::FETCH_COLUMN) as $id) {
            $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?' . (mysql() ? ' FOR UPDATE' : ''), [$id])); if (!is_object($z) || !is_array($z->wedki ?? null)) continue; $zm = false;
            foreach ($nowe as $i) {
                if (!in_array($i, $z->wedki, true)) continue; $w = gra()['wycofane'][$i]; $zwrot = $w['cena']; $zm = true; $ile++;
                foreach (['ulep', 'runy'] as $p) { $t = (array)($z->$p ?? []); if ($p === 'ulep') for ($n = 0; $n < min(10, (int)($t[$i] ?? 0)); $n++) $zwrot += zaokr($w['cena'] * .12 * pow(1.45, $n)); unset($t[$i]); $z->$p = (object)$t; }
                $z->wedki = array_values(array_diff($z->wedki, [$i])); if (($z->wedka ?? 0) === $i) $z->wedka = 0;
                foreach ([[$zwrot, 'Zwrot za wycofaną wędkę Wszystko Naraz.'], [$w['prezent'], 'Dodatek za wycofaną wędkę.']] as [$n, $za]) pytaj('INSERT INTO prezenty (gracz, typ, dane, czas) VALUES (?, ?, ?, ?)', [(int)$id, 'kasa', json_encode(['n' => (int)$n, 'za' => $za], JSON_UNESCAPED_UNICODE), time()]);
            }
            if ($zm) pytaj('UPDATE gracze SET zapis = ? WHERE id = ?', [json_encode($z, JSON_UNESCAPED_UNICODE), (int)$id]);
        }
        ustaw('wycofane', array_values(array_unique([...$byly, ...$l]))); dziennik('Wycofane wędki: zwrot i prezent dostało kont: ' . $ile . '.');
    });
}
const PROGNOZA = 5;
/** Następne pogody: [klucz, za ile sekund]. */
function prognoza(float $t): array {
    $za = max(0.0, (float)wartosc("SELECT COALESCE(MAX(koniec), 0) FROM eventy WHERE typ = 'pogoda' AND koniec > ?", [$t]) - $t); $l = [];
    foreach (array_slice(ustawienie('swiat', [])['prog'] ?? [], 0, 4) as [$id, $ile]) { $l[] = [$id, (int)round($za)]; $za += $ile; } return $l;
}
function strefaX(float $x): int { $l = gra()['strefy']; foreach ($l as $i => $s) if ($x < $s['do']) return $i; return count($l) - 1; }

/** Co kilka sekund sprawdza, czy pora na coś nowego. Wołane, gdy ktoś jest online. */
function swiat(float $t): void {
    if ($t < ((ustawienie('swiat', []))['t'] ?? 0)) return;
    razem(function () use ($t) {
        $s = ustawienie('swiat', []); if ($t < ($s['t'] ?? 0)) return; $s['t'] = $t + 3; $G = gra();
        $trwa = []; foreach (pytaj('SELECT typ, dane FROM eventy WHERE koniec > ?', [$t])->fetchAll() as $e) $trwa[$e['typ']][] = json_decode($e['dane'], true) ?: [];
        $nowy = function (string $typ, array $d, float $ile) use ($t) { pytaj('INSERT INTO eventy (typ, dane, koniec) VALUES (?, ?, ?)', [$typ, json_encode($d + ['auto' => true]), $t + $ile]); };
        // Termin sprzed ponad minuty znaczy, że nikogo nie było: odliczamy od nowa
        $pora = function (?float &$kiedy, int $od, int $do) use ($t): bool { if ($kiedy === null || $kiedy < $t - 60) $kiedy = $t + random_int($od, $do); return $kiedy <= $t; };
        pytaj('DELETE FROM eventy WHERE koniec < ?', [$t - 86400]);

        // Pogoda idzie z kolejki, z której gracze widzą prognozę
        $s['prog'] = array_values(array_filter($s['prog'] ?? [], fn($q) => isset($G['pogodaWaga'][$q[0]])));
        if (empty($trwa['pogoda']) && $s['prog']) { [$s['pog'], $ile] = array_shift($s['prog']); $nowy('pogoda', ['id' => $s['pog']], $ile); }
        while (count($s['prog']) < PROGNOZA) { $w = $G['pogodaWaga']; unset($w[$s['prog'] ? end($s['prog'])[0] : $s['pog'] ?? '']); $s['prog'][] = [losWag($w), random_int(80, 160)]; }
        if (empty($trwa['pogoda']) && !wartosc("SELECT COUNT(*) FROM eventy WHERE typ = 'pogoda' AND koniec > ?", [$t])) { [$s['pog'], $ile] = array_shift($s['prog']); $nowy('pogoda', ['id' => $s['pog']], $ile); }

        $s['wyd'] ??= null; if (!empty($trwa['wydarzenie'])) $s['wyd'] = $t + random_int(170, 280);
        elseif ($pora($s['wyd'], 40, 90)) { $l = $G['wydCzas']; unset($l[$s['ostWyd'] ?? '']); $s['ostWyd'] = (string)array_rand($l); $nowy('wydarzenie', ['id' => $s['ostWyd']], $l[$s['ostWyd']]); }

        $gracze = pytaj('SELECT id, stan FROM gracze WHERE widziany > ? AND ban = 0 AND stan IS NOT NULL', [$t - ONLINE_S])->fetchAll();
        // Władca: osobny na każdym łowisku, na którym ktoś teraz jest
        $strefy = []; foreach ($gracze as $g) $strefy[strefaX((float)((json_decode($g['stan'], true) ?: [])['x'] ?? 0))] = 1; $sa = array_column($trwa['wladca'] ?? [], 'z'); $wl = [];
        foreach (array_keys($strefy) as $z) { $q = $s['wl'][$z] ?? null; if (in_array($z, $sa, true)) $q = $t + random_int(120, 200); elseif ($pora($q, 50, 100)) { $nowy('wladca', ['z' => $z], WLADCA_T); $q = $t + WLADCA_T + random_int(120, 200); } $wl[$z] = $q; }
        $s['wl'] = $wl;

        $s['lowy'] ??= null; if (!empty($trwa['lowy'])) $s['lowy'] = $t + random_int(180, 330); // tyle spokoju po każdej bestii
        elseif ($gracze && $pora($s['lowy'], 60, 150)) {
            // Łowisko, na które dopłynął już ktoś z obecnych
            $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$gracze[array_rand($gracze)]['id']]), true) ?: []; $dalej = max(0, min($G['TAJNE'] - 1, (int)($z['dalej'] ?? 0)));
            $l = array_filter($G['bestie'], fn($b, $k) => $b['od'] <= max(1, $dalej) && $k !== ($s['ostBestia'] ?? ''), ARRAY_FILTER_USE_BOTH); if ($l) { $s['ostBestia'] = (string)array_rand($l); $nowy('lowy', ['id' => $s['ostBestia'], 'z' => random_int(0, $dalej)], LOWY_T); }
        }
        ustaw('swiat', $s);
    });
}

/** Najlepsi gracze w kilku konkurencjach. Liczone najwyżej raz na minutę, bo czyta zapisy wszystkich. */
function ranking(): array {
    $r = ustawienie('ranking', []); if (($r['t'] ?? 0) > time() - 60) return ['l' => $r['l']];
    $w = ['poz' => [], 'kasa' => [], 'atlas' => [], 'bestie' => [], 'zlow' => []];
    foreach (pytaj('SELECT id FROM gracze WHERE ban = 0 AND zapis IS NOT NULL ORDER BY widziany DESC LIMIT 500')->fetchAll(PDO::FETCH_COLUMN) as $id) {
        $g = wiersz('SELECT nick, zapis FROM gracze WHERE id = ?', [(int)$id]); $z = json_decode((string)($g['zapis'] ?? ''), true); if (!is_array($z)) continue; $l = fn($q) => is_array($q) ? $q : [];
        foreach (['poz' => $z['poz'] ?? 1, 'kasa' => $z['kasa'] ?? 0, 'atlas' => count($l($z['atlas'] ?? [])), 'bestie' => array_sum(array_filter($l($z['bestie'] ?? []), 'is_numeric')), 'zlow' => $z['zlowione'] ?? 0] as $k => $v) if (is_numeric($v) && $v > 0) $w[$k][] = ['id' => (int)$id, 'nick' => $g['nick'], 'n' => floor((float)$v)];
    }
    foreach ($w as $k => $l) { usort($l, fn($a, $b) => $b['n'] <=> $a['n']); $w[$k] = array_slice($l, 0, 10); }
    ustaw('ranking', ['t' => time(), 'l' => $w]); return ['l' => $w];
}

// Wspólny połów: jeden cel dnia dla wszystkich. Liczą się tylko ryby z przyjętych zapisów ($k['sw']), a nagroda idzie jako prezent.
const POLOW = [['kazda', 40], ['rzadka', 15], ['mut', 6], ['olb', 4]], POLOW_MIN = 3; // rodzaj i ile sztuk na jednego aktywnego gracza
function polowDnia(int $d): array {
    $l = ustawienie('polow', []); if (isset($l[$d])) return $l[$d];
    [$rodz, $na] = POLOW[$d % count(POLOW)]; $osob = max(2, min(200, (int)wartosc('SELECT COUNT(*) FROM gracze WHERE widziany > ? AND ban = 0', [time() - 3 * 86400])));
    foreach (array_keys($l) as $x) if ($x < $d - 7) unset($l[$x]); $l[$d] = ['rodz' => $rodz, 'cel' => $na * $osob]; ustaw('polow', $l); pytaj('DELETE FROM polow WHERE dzien < ?', [$d - 7]); return $l[$d];
}
function dolozPolow(int $gracz, array $ryby): void {
    $d = intdiv(time(), 86400); $rodz = polowDnia($d)['rodz']; $n = count(array_filter($ryby, fn($q) => match ($rodz) { 'rzadka' => $q[0] >= 2, 'mut' => $q[1], 'olb' => $q[2], default => true })); if (!$n) return;
    if (!pytaj('UPDATE polow SET ile = ile + ? WHERE dzien = ? AND gracz = ?', [$n, $d, $gracz])->rowCount()) pytaj('INSERT INTO polow (dzien, gracz, ile) VALUES (?, ?, ?)', [$d, $gracz, $n]);
}
function widokPolowu(int $gracz): array {
    $d = intdiv(time(), 86400); $p = polowDnia($d); $suma = fn(int $x) => (int)wartosc('SELECT COALESCE(SUM(ile), 0) FROM polow WHERE dzien = ?', [$x]);
    foreach (pytaj('SELECT dzien FROM polow WHERE gracz = ? AND nagr = 0 AND ile >= ?', [$gracz, POLOW_MIN])->fetchAll() as $q) { $x = (int)$q['dzien']; $c = ustawienie('polow', [])[$x]['cel'] ?? 0; if ($c && $suma($x) >= $c) nagrodaPolowu($gracz, $x); }
    $moj = wiersz('SELECT ile, nagr FROM polow WHERE dzien = ? AND gracz = ?', [$d, $gracz]);
    return $p + ['ile' => $suma($d), 'moje' => (int)($moj['ile'] ?? 0), 'nagr' => (bool)($moj['nagr'] ?? 0), 'min' => POLOW_MIN, 'top' => array_map(fn($q) => [$q['nick'], (int)$q['ile']], pytaj('SELECT g.nick, p.ile FROM polow p JOIN gracze g ON g.id = p.gracz WHERE p.dzien = ? AND g.ban = 0 ORDER BY p.ile DESC, g.id LIMIT 5', [$d])->fetchAll())];
}
function nagrodaPolowu(int $gracz, int $d): void {
    razem(function () use ($gracz, $d) {
        if (!pytaj('UPDATE polow SET nagr = 1 WHERE dzien = ? AND gracz = ? AND nagr = 0', [$d, $gracz])->rowCount()) return;
        $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$gracz]), true) ?: []; $l = gra()['strefy']; $i = max(0, min(count($l) - 1, (int)($z['dalej'] ?? 0)));
        pytaj('INSERT INTO prezenty (gracz, typ, dane, czas) VALUES (?, ?, ?, ?)', [$gracz, 'kasa', json_encode(['n' => (int)round($l[$i]['baza'] * 60), 'za' => 'Nagroda za Wspólny połów.'], JSON_UNESCAPED_UNICODE), time()]);
    });
}

// Turniej Graczy: pierwsze 10 minut każdej godziny. Punkty tylko z przyjętych zapisów, bez względu na łowisko; nagroda idzie jako prezent.
const TURG_S = 600, TURG_ZAPAS = 20, TURG_PKT = [10, 18, 35, 80, 200, 500], TURG_NAG = [90, 50, 30], TURG_UDZIAL = 10, TURG_MIN = 30;
function dolozTurg(int $gracz, array $ryby, ?int $t = null): void {
    $t ??= time(); if (!$ryby || $t % 3600 >= TURG_S + TURG_ZAPAS) return; $nr = intdiv($t, 3600); $p = 0; foreach ($ryby as $q) $p += (int)round((TURG_PKT[$q[0]] ?? 500) * ($q[1] ? 1.5 : 1) * ($q[2] ? 1.3 : 1));
    if (!pytaj('UPDATE turg SET pkt = pkt + ?, ryby = ryby + ? WHERE nr = ? AND gracz = ?', [$p, count($ryby), $nr, $gracz])->rowCount()) pytaj('INSERT INTO turg (nr, gracz, pkt, ryby) VALUES (?, ?, ?, ?)', [$nr, $gracz, $p, count($ryby)]);
}
function miejsceTurg(int $nr, int $gracz, int $pkt): int { return 1 + (int)wartosc('SELECT COUNT(*) FROM turg t JOIN gracze g ON g.id = t.gracz WHERE t.nr = ? AND g.ban = 0 AND (t.pkt > ? OR (t.pkt = ? AND t.gracz < ?))', [$nr, $pkt, $pkt, $gracz]); }
function widokTurg(int $gracz, ?int $t = null): array {
    $t ??= time(); $nr = intdiv($t, 3600); $s = $t % 3600; $koniec = $s >= TURG_S + TURG_ZAPAS;
    foreach (pytaj('SELECT nr, pkt FROM turg WHERE gracz = ? AND nagr = 0 AND nr <= ?', [$gracz, $koniec ? $nr : $nr - 1])->fetchAll() as $q) nagrodaTurg($gracz, (int)$q['nr'], (int)$q['pkt']);
    $moj = wiersz('SELECT pkt, ryby FROM turg WHERE nr = ? AND gracz = ?', [$nr, $gracz]);
    return ['nr' => $nr, 'trwa' => $s < TURG_S, 'zost' => $s < TURG_S ? TURG_S - $s : 3600 - $s, 'pkt' => (int)($moj['pkt'] ?? 0), 'ryby' => (int)($moj['ryby'] ?? 0), 'm' => $moj ? miejsceTurg($nr, $gracz, (int)$moj['pkt']) : 0,
        'top' => array_map(fn($q) => [$q['nick'], (int)$q['pkt'], (int)$q['gracz'] === $gracz], pytaj('SELECT g.nick, t.pkt, t.gracz FROM turg t JOIN gracze g ON g.id = t.gracz WHERE t.nr = ? AND g.ban = 0 ORDER BY t.pkt DESC, t.gracz LIMIT 10', [$nr])->fetchAll())];
}
// Miejsca na podium liczą się od dwóch graczy z punktami, żeby nikt nie wygrywał sam ze sobą
function nagrodaTurg(int $gracz, int $nr, int $pkt): void {
    razem(function () use ($gracz, $nr, $pkt) {
        if (!pytaj('UPDATE turg SET nagr = 1 WHERE nr = ? AND gracz = ? AND nagr = 0', [$nr, $gracz])->rowCount()) return; if ($pkt < TURG_MIN) return;
        $osob = (int)wartosc('SELECT COUNT(*) FROM turg t JOIN gracze g ON g.id = t.gracz WHERE t.nr = ? AND g.ban = 0 AND t.pkt >= ?', [$nr, TURG_MIN]); $m = miejsceTurg($nr, $gracz, $pkt); $x = $osob > 1 ? TURG_NAG[$m - 1] ?? TURG_UDZIAL : TURG_UDZIAL;
        $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$gracz]), true) ?: []; $l = gra()['strefy']; $i = max(0, min(count($l) - 1, (int)($z['dalej'] ?? 0)));
        pytaj('INSERT INTO prezenty (gracz, typ, dane, czas) VALUES (?, ?, ?, ?)', [$gracz, 'kasa', json_encode(['n' => (int)round($l[$i]['baza'] * $x), 'za' => $osob > 1 ? 'Turniej Graczy, miejsce ' . $m . '.' : 'Udział w Turnieju Graczy.'], JSON_UNESCAPED_UNICODE), time()]);
    });
    pytaj('DELETE FROM turg WHERE nr < ? AND nagr = 1', [$nr - 72]);
}
