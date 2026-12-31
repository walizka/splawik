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
/** Wygrana walka: dostaje ją pierwszy i każdy, kto już wtedy holował (zaczep). Zgoda czeka w kontroli gracza na zapis. */
function upoluj(int $gracz, int $nr): array {
    return razem(function () use ($gracz, $nr) {
        $fu = mysql() ? ' FOR UPDATE' : ''; $t = microtime(true); $e = wiersz("SELECT * FROM eventy WHERE id = ?$fu", [$nr]); if (!$e || !in_array($e['typ'], ['lowy', 'wladca'], true)) return ['moje' => false];
        $q = json_decode($e['dane'], true) ?: []; $kto = $q['kto'] ?? 0; if ($kto === $gracz) return ['moje' => true];
        $g = wiersz("SELECT nick, kontrola FROM gracze WHERE id = ?$fu", [$gracz]); $k = json_decode((string)$g['kontrola'], true) ?: [];
        if (isset($k['upol'][$nr])) return ['moje' => true]; $holuje = ($k['zaczep'][$nr] ?? 0) > $t - HOL_T; if ($kto && !$holuje) return ['moje' => false, 'kto' => $q['nick'] ?? ''];
        if (!$holuje && $e['koniec'] < $t - 240) return ['moje' => false]; // walka mogła się przeciągnąć po czasie
        $z = (int)($q['z'] ?? 0); $f = $e['typ'] === 'lowy' ? (string)($q['id'] ?? '') : (string)array_key_first(array_filter(gra()['wladcy'], fn($w) => $w['z'] === $z));
        unset($k['zaczep'][$nr]); $k['upol'] = array_slice(($k['upol'] ?? []) + [$nr => [$f, $z, 0]], -20, null, true);
        if (!$kto) pytaj('UPDATE eventy SET dane = ?, koniec = ? WHERE id = ?', [json_encode($q + ['kto' => $gracz, 'nick' => $g['nick']], JSON_UNESCAPED_UNICODE), min((float)$e['koniec'], $t), $nr]);
        pytaj('UPDATE gracze SET kontrola = ? WHERE id = ?', [json_encode($k), $gracz]); return ['moje' => true];
    });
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

        if (empty($trwa['pogoda'])) { $w = $G['pogodaWaga']; unset($w[$s['pog'] ?? '']); $s['pog'] = losWag($w); $nowy('pogoda', ['id' => $s['pog']], random_int(80, 160)); }

        $s['wyd'] ??= null; if (!empty($trwa['wydarzenie'])) $s['wyd'] = $t + random_int(170, 280);
        elseif ($pora($s['wyd'], 40, 90)) { $l = $G['wydCzas']; unset($l[$s['ostWyd'] ?? '']); $s['ostWyd'] = (string)array_rand($l); $nowy('wydarzenie', ['id' => $s['ostWyd']], $l[$s['ostWyd']]); }

        $gracze = pytaj('SELECT id, stan FROM gracze WHERE widziany > ? AND ban = 0 AND stan IS NOT NULL', [$t - ONLINE_S])->fetchAll();
        // Władca: osobny na każdym łowisku, na którym ktoś teraz jest
        $strefy = []; foreach ($gracze as $g) $strefy[strefaX((float)((json_decode($g['stan'], true) ?: [])['x'] ?? 0))] = 1; $sa = array_column($trwa['wladca'] ?? [], 'z'); $wl = [];
        foreach (array_keys($strefy) as $z) { $q = $s['wl'][$z] ?? null; if (in_array($z, $sa, true)) $q = $t + random_int(120, 200); elseif ($pora($q, 50, 100)) { $nowy('wladca', ['z' => $z], WLADCA_T); $q = $t + WLADCA_T + random_int(120, 200); } $wl[$z] = $q; }
        $s['wl'] = $wl;

        $s['lowy'] ??= null; if (!empty($trwa['lowy'])) $s['lowy'] = $t + random_int(480, 780);
        elseif ($gracze && $pora($s['lowy'], 300, 480)) {
            // Łowisko, na które dopłynął już ktoś z obecnych
            $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$gracze[array_rand($gracze)]['id']]), true) ?: []; $dalej = max(0, min($G['TAJNE'] - 1, (int)($z['dalej'] ?? 0)));
            $l = array_filter($G['bestie'], fn($b, $k) => $b['od'] <= max(1, $dalej) && $k !== ($s['ostBestia'] ?? ''), ARRAY_FILTER_USE_BOTH); if ($l) { $s['ostBestia'] = (string)array_rand($l); $nowy('lowy', ['id' => $s['ostBestia'], 'z' => random_int(0, $dalej)], LOWY_T); }
        }
        ustaw('swiat', $s);
    });
}
