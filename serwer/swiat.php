<?php
// Wspólny świat: pogodę, wydarzenia, władców i Wielkie Łowy losuje serwer, więc wszyscy mają to samo.
declare(strict_types=1);

const WLADCA_T = 150; const LOWY_T = 270; // ile sekund czekają na graczy
function losWag(array $wagi): string { $r = random_int(0, 999999) / 1e6 * array_sum($wagi); foreach ($wagi as $k => $w) if (($r -= $w) <= 0) return (string)$k; return (string)array_key_last($wagi); }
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

        $s['lowy'] ??= null; if (!empty($trwa['lowy'])) $s['lowy'] = $t + random_int(260, 400);
        elseif ($gracze && $pora($s['lowy'], 150, 220)) {
            // Łowisko, na które dopłynął już ktoś z obecnych
            $z = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$gracze[array_rand($gracze)]['id']]), true) ?: []; $dalej = max(0, min($G['TAJNE'] - 1, (int)($z['dalej'] ?? 0)));
            $l = array_filter($G['bestie'], fn($b, $k) => $b['od'] <= max(1, $dalej) && $k !== ($s['ostBestia'] ?? ''), ARRAY_FILTER_USE_BOTH); if ($l) { $s['ostBestia'] = (string)array_rand($l); $nowy('lowy', ['id' => $s['ostBestia'], 'z' => random_int(0, $dalej)], LOWY_T); }
        }
        ustaw('swiat', $s);
    });
}
