<?php
// Kontrola zapisów. Gra przysyła zapis i dziennik (co złowiono i zarobiono), a serwer sam liczy,
// czy z poprzedniego zapisu dało się do niego dojść. Ryby i mutacje losuje serwer („losy”).
declare(strict_types=1);

const LOSY_MAX = 40; const LOSY_CO = 2.5; // zapas losów i co ile sekund przybywa nowy

// SPLAWIK_TEMPO przyspiesza zegar kontroli tylko do testów z botem
function zegar(): float { return microtime(true) * max(1, (float)(getenv('SPLAWIK_TEMPO') ?: 1)); }
final class Oszustwo extends RuntimeException {}
function gra(): array { static $g = null; return $g ??= json_decode((string)file_get_contents(__DIR__ . '/gra.json'), true); }
function xpDo(int $p): float { return round(45 * pow($p, 1.45)); }
function xpRazem(int $poz, float $xp): float { $s = $xp; for ($p = 1; $p < $poz; $p++) $s += xpDo($p); return $s; }
function zaokr(float $v): float { $p = 10 ** (floor(log10($v)) - 1); return round($v / $p) * $p; }

// Czyta zapis tak samo jak oczysc() w grze: tylko znane pola i poprawne liczby
function czysty(array $d): array {
    $G = gra(); $L = fn($v, $a, $b, $z) => (is_int($v) || is_float($v)) && is_finite((float)$v) ? max($a, min($b, (float)$v)) : (float)$z; $C = fn($v, $a, $b, $z) => (int)floor($L($v, $a, $b, $z));
    $T = fn($k) => is_array($d[$k] ?? null) ? $d[$k] : []; $mapa = function ($k, $klucze, $max) use ($T, $C) { $w = []; $t = $T($k); foreach ($klucze as $q) { $n = $C($t[$q] ?? null, 0, $max, 0); if ($n) $w[$q] = $n; } return $w; };
    $nr = fn($k, $n) => array_values(array_unique(array_filter($T($k), fn($i) => is_int($i) && $i >= 0 && $i < $n))); $naz = fn($k, $t) => array_values(array_unique(array_filter($T($k), fn($q) => is_string($q) && isset($t[$q]))));
    $ryba = function ($l) use ($G, $L) { $w = []; foreach ($l as $q) if (is_array($q) && is_string($q['f'] ?? null) && ryba($q['f']) && $L($q['w'] ?? null, 0, 1e9, 0) > 0) $w[] = ['f' => $q['f'], 'w' => (float)$q['w'], 'v' => round($L($q['v'] ?? null, 0, 1e15, 0)), 'm' => is_string($q['m'] ?? null) && isset($G['mutacje'][$q['m']]) ? $q['m'] : null, 'o' => !empty($q['o'])]; return $w; };
    $s = ['kasa' => $L($d['kasa'] ?? null, 0, 1e12, 0), 'xp' => $L($d['xp'] ?? null, 0, 1e12, 0), 'poz' => $C($d['poz'] ?? null, 1, 999, 1), 'dalej' => $C($d['dalej'] ?? null, 0, $G['TAJNE'] - 1, 0), 'fala' => $C($d['fala'] ?? null, 0, 999, 0), 'akwM' => $C($d['akwM'] ?? null, 4, 12, 4), 'perkiX' => $C($d['perkiX'] ?? null, 0, 99999, 0), 'zlowione' => $C($d['zlowione'] ?? null, 0, 1e12, 0), 'dania' => $C($d['dania'] ?? null, 0, 1e9, 0), 'seriaD' => $C($d['seriaD'] ?? null, 0, 9999, 0)];
    $s['dzien'] = is_string($d['dzien'] ?? null) ? substr($d['dzien'], 0, 10) : ''; $s['wedki'] = array_values(array_unique([0, ...array_filter($nr('wedki', count($G['wedki'])), fn($i) => !isset($G['wycofane'][$i]))])); $s['lodzie'] = array_values(array_unique([0, ...$nr('lodzie', count($G['lodzie']))])); $s['relikty'] = $nr('relikty', $G['relikty']); $s['mapy'] = $nr('mapy', count($G['strefy']));
    $s['kompani'] = $naz('kompani', $G['kompani']); $s['stroje'] = array_values(array_unique(['klasyk', ...$naz('stroje', $G['stroje'])]));
    $s['ulep'] = $mapa('ulep', $s['wedki'], 10); $s['przynety'] = $mapa('przynety', array_keys($G['przynety']), 1e6); $s['wladcy'] = $mapa('wladcy', range(0, count($G['wladcy']) - 1), 1e6); $s['bestie'] = $mapa('bestie', array_keys($G['bestie']), 1e6); $s['tal'] = $mapa('tal', $G['talenty'], 99); $s['muty'] = $mapa('muty', array_keys($G['mutacje']), 1e9); $s['osi'] = $mapa('osi', array_column($G['osi'], 0), 99); $s['nur'] = $mapa('nur', array_keys($G['nur']), $G['NUR_MAX']); $s['med'] = $mapa('med', array_keys($G['puchary']), 1e6);
    $s['nurIle'] = $C($T('nur')['ile'] ?? null, 0, 1e9, 0); $s['runy'] = []; foreach ($s['wedki'] as $i) { $r = $T('runy')[$i] ?? null; if (is_string($r) && isset($G['runy'][$r])) $s['runy'][$i] = $r; }
    $s['atlas'] = []; foreach ($T('atlas') as $k => $q) if (isset($G['ryby'][$k]) && is_array($q) && $C($q['n'] ?? null, 0, 1e9, 0) > 0) $s['atlas'][$k] = 1;
    $f = $T('fab'); $s['fab'] = ['i' => $C($f['i'] ?? null, 0, count($G['fabula']), 0), 'ile' => $C($f['ile'] ?? null, 0, 1e9, 0)];
    $s['wyp'] = []; foreach ($G['wyprawy'] as $w) { $q = $T('wyp')[$w['id']] ?? null; $s['wyp'][$w['id']] = is_array($q) ? ['k' => $C($q['k'] ?? null, 0, count($w['kroki']), 0), 'ile' => $C($q['ile'] ?? null, 0, 1e9, 0)] : ['k' => 0, 'ile' => 0]; }
    $s['siatka'] = $ryba($T('siatka')); $s['akw'] = array_slice($ryba($T('akw')), 0, $s['akwM']); $s['danie'] = is_string($T('danie')['id'] ?? null) && isset($G['dania'][$T('danie')['id']]) ? $T('danie')['id'] : null;
    $s['nast'] = []; foreach (array_slice($T('nast'), 0, 200) as $q) if (is_array($q) && is_string($q['f'] ?? null) && isset($G['ryby'][$q['f']])) $s['nast'][] = $q['f'] . '|' . (is_string($q['m'] ?? null) ? $q['m'] : ''); $s['wiec'] = []; foreach (array_slice($T('wiec'), 0, 3) as $q) if (is_array($q) && is_int($q['nr'] ?? null) && is_numeric($q['x'] ?? null) && is_string($q['p'] ?? null) && isset($G['przynety'][$q['p']])) $s['wiec'][$q['nr']] = [(float)$q['x'], $q['p']]; $f = $T('trop'); $s['trop'] = ['d' => $C($f['d'] ?? null, 0, 1e6, 0), 'n' => $C($f['n'] ?? null, 0, 1e6, 0)]; return $s;
}
function ryba(string $f): ?array { $G = gra(); return $G['ryby'][$f] ?? $G['wladcy'][$f] ?? $G['bestie'][$f] ?? null; }

// Losy: gra bierze je po kolei, więc nie da się wybrać sobie rzadkiej ryby
function losy(array &$k, float $t): array {
    $k['lt'] ??= $t - 15 * LOSY_CO; $k['ln'] ??= 0; $k['losy'] ??= []; $n = (int)floor(($t - $k['lt']) / LOSY_CO); $k['lt'] += $n * LOSY_CO;
    for ($n = min($n, LOSY_MAX - count($k['losy'])); $n > 0; $n--) { $u = []; for ($i = 0; $i < 12; $i++) $u[] = random_int(0, 999999) / 1e6; $k['losy'][++$k['ln']] = $u; }
    return array_map(fn($i) => [$i, $k['losy'][$i]], array_keys($k['losy']));
}

// Tropy: ta sama ryba dnia co w gra.js (ziarno i tropRyba)
function mnoz32(int $a, int $b): int { $a &= 0xffffffff; $b &= 0xffffffff; return (($a & 0xffff) * $b + (((($a >> 16) * ($b & 0xffff)) & 0xffff) << 16)) & 0xffffffff; }
function ziarno(int $a, int $b = 0, int $c = 0): float { $h = mnoz32($a, 374761393) ^ mnoz32($b, 668265263) ^ mnoz32($c, 1274126177); $h = mnoz32($h ^ ($h >> 13), 1274126177); $h = mnoz32($h ^ ($h >> 15), 2246822519); return ($h ^ ($h >> 16)) / 4294967296; }
function tropRyba(int $d, int $i): string { $G = gra(); $p = $G['tropy']['poziomy'][$i]; $l = []; foreach ($G['ryby'] as $id => $r) if ($r['z'] >= $p['od'] && $r['z'] <= $p['do'] && in_array($r['r'], $p['r'], true) && !$r['w']) $l[] = (string)$id; return $l[(int)floor(ziarno($d, $i, 4242) * count($l))]; }

/** Sprawdza przejście ze starego zapisu do nowego. Rzuca Oszustwo, gdy się nie zgadza. */
function sprawdzZapis(?array $stary, array $nowy, array $dz, int $losDo, array $hol, array $prez, array $eventy, array &$k, float $t): void {
    $G = gra(); $B = czysty($nowy); $A = czysty($stary ?? ['kasa' => 0, 'przynety' => ['robak' => 5]]); $nie = function (string $co) { throw new Oszustwo($co); };
    $dt = max(0.0, $t - ($k['t'] ?? $t)); $k['w'] ??= []; $k['wt'] ??= $t; $ile = $t - $k['wt']; $k['wt'] = $t; if (count($dz) > 4000) $nie('za długi dziennik');
    // Wiadra: ile razy coś może się zdarzyć w czasie [przybywa na sekundę, najwięcej, na start]
    $wiadra = ['wladca' => [1 / 80, 6, 2], 'bestia' => [1 / 150, 4, 2], 'nur' => [1 / 12, 20, 2], 'tur' => [1 / 170, 3, 1.2], 'zlec' => [1 / 6, 40, 4], 'mapa' => [1, 9, 9], 'wyd' => [1 / 5, 80, 20], 'monety' => [.16, 140, 40], 'paczka' => [.05, 60, 10]];
    foreach ($wiadra as $n => [$r, $max, $start]) $k['w'][$n] = min($max, ($k['w'][$n] ?? $start) + $r * $ile);
    $wez = function (string $n, float $ile = 1) use (&$k, $nie) { if ($ile > $k['w'][$n] + 1e-6) $nie('za często: ' . $n); $k['w'][$n] -= $ile; };
    // Prezenty od admina odebrane w tym zapisie
    $kom = false; $dar = []; $mapyDar = []; foreach ($prez as $p) { if ($p['typ'] === 'skarb') $mapyDar[2000000000 + ($p['id'] ?? 0)] = 1; if ($p['typ'] === 'komplet') $kom = true; $dar[$p['typ']][] = $p['dane']; }
    $darNr = fn($q) => $q['id'] ?? $q['i'] ?? $q['f'] ?? null; $dal = function (string $typ, $co) use (&$dar, $kom, $darNr) { if ($kom) return true; foreach ($dar[$typ] ?? [] as $q) if ($darNr($q) === $co || $darNr($q) === '*') return true; return false; };
    $darN = fn(string $typ) => array_sum(array_map(fn($q) => max(0, (int)($q['n'] ?? 0)), $dar[$typ] ?? []));
    // Eventy admina z tego czasu
    $mn = ['cena' => 1.0, 'xp' => 1.0, 'szcz' => 0.0]; $evWyd = []; $evMut = []; foreach ($eventy as $e) { $q = $e['dane']; if ($e['typ'] === 'mnoznik') { $mn['cena'] *= max(1, min(100, (float)($q['cena'] ?? 1) ?: 1)); $mn['xp'] *= max(1, min(100, (float)($q['xp'] ?? 1) ?: 1)); $mn['szcz'] += max(0, min(1000, (float)($q['szcz'] ?? 0))); } if ($e['typ'] === 'wydarzenie') $evWyd[$q['id'] ?? ''] = 1; if ($e['typ'] === 'mutacja') $evMut[$q['m'] ?? ''] = max($evMut[$q['m'] ?? ''] ?? 0, (float)($q['szansa'] ?? 0)); }
    if (isset($evWyd['monety']) || isset($evWyd['prezenty'])) { $k['w']['monety'] += 1.3 * min($dt, 600) + 5; $k['w']['paczka'] += .6 * min($dt, 600) + 3; }

    $tal = fn(string $q) => max($A['tal'][$q] ?? 0, $B['tal'][$q] ?? 0); $fala = max($A['fala'], $B['fala']); $baza = $G['strefy'][max($A['dalej'], $B['dalej'])]['baza']; $rel = max(count($A['relikty']), count($B['relikty']));
    $wedki = array_unique([...$A['wedki'], ...$B['wedki']]); $kompani = array_unique([...$A['kompani'], ...$B['kompani']]); $dania = array_filter([$A['danie'], $B['danie']]); $noweDanie = $B['dania'] > $A['dania'] || !empty($dar['danie']);
    $pasW = function ($i, $komp, string $id) use ($G) { $v = 0; foreach ($G['wedki'][$i]['pas'] as $p) if ($p[0] === $id) $v = $p[1]; if ($komp !== null && $G['kompani'][$komp]['p'][0] === $id) $v += $G['kompani'][$komp]['p'][1]; return $v; };
    $xpPas = 0; foreach ($wedki as $i) $xpPas = max($xpPas, $pasW($i, null, 'xp')); $xpEf = max([0, ...array_map(fn($q) => $q['xp'] ?? 0, $G['dania'])]) * ($dania || $noweDanie ? 1 : 0) + max([0, ...array_map(fn($q) => $q['xp'] ?? 0, array_filter($G['wydarzenia'], fn($i) => !in_array($i, $G['wydAdmin'], true), ARRAY_FILTER_USE_KEY))]) + array_sum(array_map(fn($q) => $q['xp'] ?? 0, array_intersect_key($G['wydarzenia'], $evWyd)));
    $xpM = (1 + ($xpPas + $tal('nauka') * 8) / 100) * (1 + $xpEf) * (1 + $fala * $G['fala']['bonus']['xp']);

    $dochod = 0.0; $xp = 0.0; $pula = []; foreach ([...$A['siatka'], ...$A['akw']] as $r) $pula[] = $r; $dzis = ['gat' => [], 'mut' => [], 'boss' => [], 'bestia' => []]; $polow = []; $uzyte = []; $przyn = []; $tury = []; $nurki = 0; $relOk = []; $akw = 0.0; $paczki = []; $zlec = 0; $tropy = 0; $skarby = 0; $dostawy = 0; $wiec = []; $nast = [...$A['nast']]; foreach ($dar['nastepna'] ?? [] as $q) $nast[] = ($q['f'] ?? '') . '|' . ($q['m'] ?? ''); $sumaV = 0.0;
    $strefa = function ($i) use ($G, $A, $B, $nie) { if (!is_int($i) || !isset($G['strefy'][$i])) $nie('łowisko'); if ($i < $G['TAJNE'] ? $i > max($A['dalej'], $B['dalej']) : !otwarte($B, $i) && !otwarte($A, $i)) $nie('łowisko ' . $i); return $G['strefy'][$i]['baza']; };
    foreach ($dz as $z) {
        if (!is_array($z) || !is_string($z[0] ?? null)) $nie('dziennik'); $n1 = is_int($z[1] ?? null) || is_float($z[1] ?? null) ? (float)$z[1] : 0.0; if ($n1 < 0 || !is_finite($n1)) $nie('dziennik');
        switch ($z[0]) {
            case 'r': // [r, los, ryba, waga, wartość, mutacja, olbrzym, rodzaj, okoliczności]
                [, $los, $f, $w, $v, $m, $o, $rodz, $c] = $z + array_fill(0, 9, null); if (!is_string($f) || !is_numeric($w) || !is_numeric($v) || !is_array($c)) $nie('dziennik'); $w = (float)$w; $v = (float)$v; if (!($w > 0) || !($v >= 0)) $nie('dziennik');
                if ($m !== null && (!is_string($m) || !isset($G['mutacje'][$m]))) $nie('mutacja');
                if ($rodz === 'dar') { if (!$dal('ryba', $f) || !ryba($f)) $nie('ryba z prezentu'); $q = $G['ryby'][$f] ?? null; if ($w > ryba($f)['kg'][1] * 1.21) $nie('waga'); if (!$q) { $max = $G['wladcaCena'][min(ryba($f)['z'] ?? $G['TAJNE'] - 1, count($G['strefy']) - 1)]; if (isset($G['bestie'][$f])) $max = $G['bestiaCena']; $max *= ($m ? $G['mutacje'][$m]['x'] : 1); if ($v > $max + 1) $nie('wartość'); $pula[] = ['f' => $f, 'w' => $w, 'v' => $v, 'm' => $m, 'o' => (bool)$o]; if ($m) $dzis['mut'][$m] = 1; break; } }
                $q = $G['ryby'][$f] ?? null; if (!$q) $nie('nieznana ryba'); if ($rodz !== 'dar' && $rodz !== 'nast') $strefa($q['z']);
                $i = $c['i'] ?? null; $ko = $c['k'] ?? null; if (!is_int($i) || !in_array($i, $wedki, true)) $nie('wędka'); if ($ko !== null && !in_array($ko, $kompani, true)) $nie('kompan'); $P = fn(string $id) => $pasW($i, $ko, $id); $bon = $G['strefy'][$q['z']]['bon'];
                // Podarowaną rybę można wyłowić na każdej mapie, a gra liczy bonus mapy, na której stoi gracz
                if ($rodz === 'nast' || $rodz === 'dar' || ($rodz === 'x2' && !empty($polow[$los]['nast']))) foreach ($G['strefy'] as $s0) foreach ((array)$s0['bon'] as $x => $y) $bon[$x] = max($bon[$x] ?? 0, $y);
                $ef = []; foreach ((array)($c['d'] ?? []) as $d) if ($d !== null) { if (!is_string($d) || !isset($G['dania'][$d]) || (!in_array($d, $dania, true) && !$noweDanie)) $nie('danie'); foreach ($G['dania'][$d] as $x => $y) $ef[$x] = max($ef[$x] ?? 0, $y); }
                $ew = []; $es = []; $byly = []; $jest = false; foreach ((array)($c['e'] ?? []) as $e) if ($e !== null) { if (!is_string($e) || !isset($G['wydarzenia'][$e])) $nie('wydarzenie'); if (!isset($evWyd[$e])) { if (in_array($e, $G['wydAdmin'], true)) $nie('wydarzenie admina'); $jest = true; } if (isset($evWyd[$e])) { if (!isset($byly[$e])) foreach ($G['wydarzenia'][$e] as $x => $y) $es[$x] = ($es[$x] ?? 0) + max(0, $y); $byly[$e] = 1; } else foreach ($G['wydarzenia'][$e] as $x => $y) $ew[$x] = max($ew[$x] ?? 0, $y); } foreach ($es as $x => $y) $ew[$x] = ($ew[$x] ?? 0) + $y; /* trwające eventy się sumują */ if ($jest && $rodz === 'g') $wez('wyd'); foreach ($ew as $x => $y) $ef[$x] = ($ef[$x] ?? 0) + $y;
                $runy = array_filter([$G['runy'][$A['runy'][$i] ?? ''] ?? null, $G['runy'][$B['runy'][$i] ?? ''] ?? null]); $ru = fn(string $x, float $z0) => max([$z0, ...array_map(fn($r) => $r[$x] ?? $z0, $runy)]);
                $cena = $ru('cena', 1) + $G['pogoda']['cena'] - 1 + ($P('cena') + $tal('handel') * 4 + $rel * 3) / 100 + (($bon['cena'] ?? 0) ?: 1) - 1 + ($ef['cena'] ?? 0) + $fala * $G['fala']['bonus']['cena'];
                                if ($w > $q['kg'][1] * ($o ? 1.51 : 1.0001)) $nie('waga'); $max = max(1, min($G['wladcaCena'][$q['z']] * $G['rybaMax'], $G['strefy'][$q['z']]['baza'] * $G['rzadkosci'][$q['r']]['mnoz'] * pow($w / (($q['kg'][0] + $q['kg'][1]) / 2), .6) * ($m ? $G['mutacje'][$m]['x'] : 1) * ($o ? 1.4 : 1) * $cena) * $mn['cena'] + 1);
                if ($rodz === 'extra') { // dodatkowe ryby z sieci i tornada
                    if ($m || $o || $q['r'] > 3 || !isset($polow[$los]) || --$polow[$los]['extra'] < 0) $nie('dodatkowa ryba');
                } elseif ($rodz === 'wiec') { // ryba z więcierza: kosz stał w poprzednim zapisie, a czas liczy serwer
                    $u = is_int($los) ? ($k['wiec'][$los] ?? null) : null; if (!$u || !isset($A['wiec'][$los]) || isset($B['wiec'][$los])) $nie('więcierz'); $wiec[$los] = ($wiec[$los] ?? 0) + 1;
                    if ($m || $o || $q['r'] > 3 || $u[1] !== $q['z'] || $wiec[$los] > min(6, floor(($t - $u[0] + 25) / 240))) $nie('ryba z więcierza');
                } elseif ($rodz === 'x2') { $u = $k['losy'][$los] ?? null; if (!$u || empty($polow[$los]['x2']) || $polow[$los]['x2'] !== [$f, $w, $v, $m] || $u[10] * 100 >= $P('podwoj')) $nie('podwójna ryba'); $polow[$los]['x2'] = null; $max = INF;
                } elseif ($rodz === 'g' || $rodz === 'nast') {
                    $u = is_int($los) ? ($k['losy'][$los] ?? null) : null; if (!$u || isset($uzyte[$los]) || $los > $losDo) $nie('los'); $uzyte[$los] = 1;
                    $p = $c['p'] ?? null; if ($p !== null) { if (!is_string($p) || !isset($G['przynety'][$p])) $nie('przynęta'); if (!$P('oszcz') && ($k['hol'] ?? 0) !== $los) $przyn[$p] = ($przyn[$p] ?? 0) + 1; }
                    $W = $G['wedki'][$i]; $ul = max($A['ulep'][$i] ?? 0, $B['ulep'][$i] ?? 0); $sz = $W['szcz'] + $ul * (.05 + $W['szcz'] * .025) + $ru('szcz', 0) + ($B['poz'] - 1) * .01 + $tal('fart') * .12 + ($ef['szcz'] ?? 0) + $fala * $G['fala']['bonus']['szcz'] + ($p ? $G['przynety'][$p]['szcz'] : 0) + .8 + $G['pogoda']['szcz'] + max($P('noc'), $P('dzien')) + $P('sztorm') + $P('seria') * 10 + ($bon['szcz'] ?? 0) + $P('echo') + $mn['szcz'];
                    if ($rodz === 'nast') { $j = array_search($f . '|' . ($m ?? ''), $nast, true); if ($j === false) foreach ($nast as $x => $y) if (str_starts_with($y, $f . '|') && (!$m || $y === $f . '|')) { $j = $x; break; } if ($j === false) $nie('ryba z prezentu'); unset($nast[$j]); }
                    else { // czy ten los przy najlepszym możliwym szczęściu mógł dać tak rzadką rybę
                        $rz = $q['r']; $gora = 0; $dol = 0; foreach ($G['ryby'] as $r) if ($r['z'] === $q['z']) { $x = $G['rzadkosci'][$r['r']]['waga'] * pow(1 + $sz, $r['r'] * .55); if ($r['r'] >= $rz) $gora += $x; elseif (!$r['w']) $dol += $x; }
                        if ($u[0] > $gora / ($gora + $dol) + 1e-6 && $u[1] * 100 >= $P('portal')) $nie('za rzadka ryba');
                    }
                    if ($m) { $M = $G['mutacje'][$m]; $sp = 0; foreach ($W['pas'] as $x) if ($x[0] === 'm_' . $m) $sp = $x[1];
                        $ok = $u[6] * 100 < $sp || ($m === 'cekin' && $u[4] * 100 < $P('cekin')) || ($m === 'teczowa' && $u[5] * 100 < $P('brokat')) || $u[7] * 100 < ($evMut[$m] ?? 0) || $rodz === 'nast';
                        if (!$ok && $M['waga'] > 0) { $gora = 0; $dol = 0; foreach ($G['mutacje'] as $x) if ($x['x'] >= $M['x']) $gora += $x['waga']; elseif (!$x['w']) $dol += $x['waga']; $sz2 = .055 * (($bon['mut'] ?? 0) ?: 1) * $ru('mut', 1) * ($P('mut') ?: 1) * (1 + $tal('odmiana') * .08) * (1 + ($ef['mut'] ?? 0)) * ($p ? $G['przynety'][$p]['mut'] : 1) * (1 + $sz * .15); $ok = $u[3] <= $gora / ($gora + $dol) + 1e-6 && ($u[2] < $sz2 + 1e-6 || $P('ladunek')); }
                        if (!$ok) $nie('mutacja ' . $m); }
                    $polow[$los] = ['f' => $f, 'q' => $q, 'm' => $m, 'o' => (bool)$o, 'nast' => $rodz === 'nast', 'x2' => [$f, $w, $v, $m], 'extra' => ($u[11] * 100 < $P('siec') ? 2 : 0) + ($P('tornado') ? 3 : 0)];
                    $max = $max * ($u[9] * 100 < $P('midas') ? 3 : 1) * 1.15 * (1 + 5 * (.06 + $tal('perlarz') * .01)) * (1 + (10 + $tal('rozped')) * .02) * ($P('karty') ? 2.2 : 1) + 1;
                    if ($P('skarb')) $polow[$los]['skarb'] = $G['strefy'][$q['z']]['baza'] * 8 + 1;
                    $xp += $G['rzadkosci'][$q['r']]['xp'] * (1 + $q['z'] * .5) * (isset($A['atlas'][$f]) ? 1 : 2) * (1 + ($P('xp') + $tal('nauka') * 8) / 100) * (1 + ($ef['xp'] ?? 0)) * (1 + $fala * $G['fala']['bonus']['xp']) * (($bon['xp'] ?? 0) ?: 1) * $mn['xp'];
                } elseif ($rodz !== 'dar') $nie('dziennik');
                if ($v > $max) $nie('wartość ryby ' . $f . ': ' . round($v) . ' z ' . round($max)); $pula[] = ['f' => $f, 'w' => $w, 'v' => round($v), 'm' => $m, 'o' => (bool)$o]; $dzis['gat'][$f] = 1; if ($m) $dzis['mut'][$m] = 1;
                if ($rodz !== 'dar' && !isset($A['atlas'][$f]) && empty($dzis['prem'][$f]) && ($rodz === 'g' || $rodz === 'nast')) { $dzis['prem'][$f] = 1; $dochod += round($G['strefy'][$q['z']]['baza'] * $G['rzadkosci'][$q['r']]['mnoz'] * 1.5); } break;
            case 'boss': // [boss, waga, id, łowisko, wartość]
                [, $w, $f, $zz, $v, $nr, $bm, $bo] = $z + array_fill(0, 8, null);
                // Serwer musiał przyznać tę sztukę; powtórzony wpis niczego nie dodaje
                $u = is_int($nr) ? ($k['upol'][$nr] ?? null) : null; if (!$u || $u[0] !== $f || $u[1] !== $zz) $nie('złowione bez zgody serwera'); if ($u[2]) break; $k['upol'][$nr][2] = 1; $be = is_string($f) && isset($G['bestie'][$f]); if (!$be && !(is_string($f) && isset($G['wladcy'][$f]))) $nie('władca'); if (!$be && $zz !== $G['wladcy'][$f]['z']) $nie('władca'); $bo = (bool)$bo; if ($bm !== null && $bm !== ($u[3] ?? null) || $bo && empty($u[4])) $nie('mutacja bestii'); $b = $strefa($zz) * (1 + $tal('pogromca') * .1); if (!is_numeric($v) || $v > round($be ? $G['bestiaCena'] * (1 + $tal('pogromca') * .1) * ($bm ? $G['mutacje'][$bm]['x'] : 1) * ($bo ? 1.4 : 1) : $G['wladcaCena'][$zz] * (1 + $tal('pogromca') * .1) * $mn['cena']) + 1) $nie('wartość władcy'); if ($n1 > ryba($f)['kg'][1] * ($bo ? 1.51 : 1.0001)) $nie('waga'); $wez($be ? 'bestia' : 'wladca');
                $kl = $be ? 'bestia' : 'boss'; $nr = $be ? $f : $zz; if (empty($A[$be ? 'bestie' : 'wladcy'][$nr]) && empty($dzis[$kl][$nr])) $dochod += $be ? $G['bestiaPremia'] : round($b * 90); $dzis[$kl][$nr] = ($dzis[$kl][$nr] ?? 0) + 1; $xp += ($be ? 900 : 500) * (1 + $zz * .5); $pula[] = ['f' => $f, 'w' => $n1, 'v' => (float)$v, 'm' => $bm, 'o' => $bo]; if ($bm) $dzis['mut'][$bm] = 1; break;
            case 'skarb': $l = $z[2] ?? null; if (!is_int($l) || $n1 > ($polow[$l]['skarb'] ?? 0)) $nie('skarb'); $polow[$l]['skarb'] = 0; $dochod += $n1; break;
            // Mapa skarbu wypada z ryby złowionej w tym zapisie, a skarb z mapy można wyłowić raz (te same liczby są w SKARB w gra.js)
            case 'mapa': $l = $z[2] ?? null; if (!is_int($l) || empty($polow[$l]['f']) || !empty($polow[$l]['nast']) || ziarno($l, 771, 5) >= .06) $nie('mapa skarbu'); $k['mapa'] = [$l, $G['ryby'][$polow[$l]['f']]['z']]; break;
            case 'wykop': $l = $z[2] ?? null; if (is_int($l) && isset($mapyDar[$l])) { unset($mapyDar[$l]); $k['mapa'] = [$l, $z[3] ?? null]; } if (!is_int($l) || ($k['mapa'][0] ?? null) !== $l) $nie('skarb bez mapy'); if ($n1 > round($strefa($k['mapa'][1]) * (8 + 12 * ziarno($l, 772, 5))) + 1) $nie('skarb'); $k['mapa'] = null; $skarby++; $dochod += $n1; break;
            case 'moneta': $wez('monety', $n1 / $baza); $dochod += $n1; break;
            case 'paczka': if (!is_string($z[2] ?? null) || !isset($G['przynety'][$z[2]])) $nie('paczka'); $wez('paczka'); $paczki[$z[2]] = ($paczki[$z[2]] ?? 0) + 2; break;
            // Na każdym łowisku butelka pojawia się raz na 100 s, a szybka łódź zbiera je z wielu łowisk naraz
            case 'butelka': if ($n1 > $strefa($z[2] ?? null) * 5 + 1) $nie('butelka'); [$bn, $bt] = $k['but'][$z[2]] ?? [3, $t]; $bn = min(4, $bn + max(0, $t - $bt) / 90); if ($bn < 1) $nie('za często: butelka'); $k['but'][$z[2]] = [round($bn - 1, 3), $t]; $dochod += $n1; break;
            case 'nur': $wez('nur'); $b = $strefa($z[2] ?? null); if ($n1 > $b * 35 + 2) $nie('nurkowanie'); $nurki++; $relOk[$z[2]] = 1; $dochod += $n1; $xp += 125 * (1 + $z[2] * .5) * $xpM; break;
            case 'tur': [, , $i, $m] = $z + array_fill(0, 4, null); if (!is_int($i) || !isset($G['puchary'][$i]) || !in_array($m, [0, 1, 2, 3], true) || $B['poz'] < $G['puchary'][$i]['poz']) $nie('turniej'); $wez('tur'); if ($n1 > round(zaokr($baza * $G['puchary'][$i]['nag']) * [1, .4, .15, 0][$m]) + 1) $nie('turniej'); if ($m === 0) $tury[$i] = ($tury[$i] ?? 0) + 1; $dochod += $n1; $xp += 260 * (1 + $i) * (1 + max($A['dalej'], $B['dalej']) * .3); break;
            case 'zlec': $wez('zlec'); $zlec++; if ($n1 > $strefa($z[2] ?? null) * 36 + 5) $nie('zlecenie'); $dochod += $n1; $xp += 25 * (1 + $z[2] * .6); break;
            case 'trop': // [trop, nagroda, dzień, numer, los]: ryba dnia złowiona w tym zapisie, każdy trop raz
                [, , $d, $i, $l] = $z + array_fill(0, 5, null); $dz0 = intdiv(time(), 86400); if (!is_int($d) || $d > $dz0 || $d < $dz0 - 1 || !in_array($i, [0, 1, 2], true)) $nie('trop'); if (!is_int($l) || ($polow[$l]['f'] ?? '') !== tropRyba($d, $i) || !empty($polow[$l]['nast'])) $nie('trop: inna ryba');
                foreach (array_keys($k['trop'] ?? []) as $x) if ($x < $dz0 - 2) unset($k['trop'][$x]); if (($k['trop'][$d] ?? 0) >> $i & 1) $nie('trop drugi raz'); if ($n1 > round($strefa($G['ryby'][$polow[$l]['f']]['z']) * $G['tropy']['poziomy'][$i]['x'] * $G['tropy']['mnoz']) + 1) $nie('trop'); $k['trop'][$d] = ($k['trop'][$d] ?? 0) | 1 << $i; $tropy++; $dochod += $n1; break;
            case 'nadaj': // [nadaj, 0, okno, wyspa, najdalsze łowisko]: jedna paczka na wyspę i okno, adres liczy serwer
                [, , $d, $i, $m] = $z + array_fill(0, 5, null); $ok0 = intdiv(time(), 600); if (!is_int($d) || $d > $ok0 + 1 || $d < $ok0 - 6 || !is_int($m) || $m < 1 || $m > min($G['TAJNE'] - 1, max($A['dalej'], $B['dalej'])) || !is_int($i) || $i < 0 || $i > $m) $nie('paczka pocztowa');
                foreach (array_keys($k['pocz'] ?? []) as $x) if ($x < $ok0 - 8) unset($k['pocz'][$x]); if (($k['pocz'][$d] ?? 0) >> $i & 1) $nie('paczka drugi raz'); $k['pocz'][$d] = ($k['pocz'][$d] ?? 0) | 1 << $i; $c = (int)floor(ziarno($d, $i, 881) * $m); $k['pacz'] = [$d, $i, $c >= $i ? $c + 1 : $c]; break;
            case 'dorecz': [, , $d, $i] = $z + array_fill(0, 4, null); $q = $k['pacz'] ?? null; if (!$q || $q[0] !== $d || $q[1] !== $i) $nie('dostawa bez paczki'); if ($n1 > round($G['strefy'][max($q[1], $q[2])]['baza'] * (4 + 2 * abs($q[1] - $q[2]))) * 1.5 + 1) $nie('dostawa'); $k['pacz'] = null; $dostawy++; $dochod += $n1; break;
            case 'akw': $akw += $n1; break;
            default: $nie('dziennik');
        }
    }
    // Ryba jeszcze na haczyku: przynętę liczymy teraz, a nie drugi raz przy złowieniu
    [$hl, $hp, $hi, $hk] = $hol + array_fill(0, 4, null); $hl = is_int($hl) && isset($k['losy'][$hl]) ? $hl : 0;
    if ($hl && $hl !== ($k['hol'] ?? 0) && is_string($hp) && isset($G['przynety'][$hp]) && in_array($hi, $wedki, true) && ($hk === null || in_array($hk, $kompani, true)) && !$pasW($hi, $hk, 'oszcz')) $przyn[$hp] = ($przyn[$hp] ?? 0) + 1;
    $k['hol'] = $hl;
    // Mapa skarbu z panelu: zostaje w grze, dopóki gracz jej nie wyłowi
    $ms = $nowy['skarb'] ?? null; if (is_array($ms) && is_int($ms['nr'] ?? null) && isset($mapyDar[$ms['nr']])) { $strefa($ms['z'] ?? null); $k['mapa'] = [$ms['nr'], $ms['z']]; }
    if ($zlec > 3 + 3 * count($polow)) $nie('zlecenia');
    $k['sw'] = []; foreach ($polow as $q) if (empty($q['nast'])) $k['sw'][] = [$q['q']['r'], (bool)$q['m'], $q['o']]; // świeże ryby do Wspólnego połowu
    // Więcierze: nowy kosz zjada przynętę i dostaje czas serwera, zabrany znika z pamięci
    foreach (array_diff_key($B['wiec'], $A['wiec']) as $nr => [$x, $p]) { $zz = 0; while ($zz < count($G['strefy']) - 1 && $x >= $G['strefy'][$zz]['do']) $zz++; $k['wiec'][$nr] = [$t, $zz]; $przyn[$p] = ($przyn[$p] ?? 0) + 1; }
    foreach (array_intersect_key($B['wiec'], $A['wiec']) as $nr => $q) if ($q !== $A['wiec'][$nr]) $nie('przestawiony więcierz');
    foreach (array_keys($k['wiec'] ?? []) as $nr) if (!isset($B['wiec'][$nr])) unset($k['wiec'][$nr]);
    if ($B['trop']['n'] > $A['trop']['n'] + $tropy) $nie('liczba tropów');
    foreach ($pula as $r) $sumaV += $r['v'];
    if ($akw > 0) { $r = fn($l) => array_sum(array_map(fn($q) => min($q['v'], isset($G['bestie'][$q['f']]) ? $G['bestiaAkw'] : $G['akwMax']), $l)) * .3 * (1 + $tal('akwarysta') * .12) / 60; $min = min(480, ($t - ($k['akw'] ?? 0)) / 60 + 1); if ($akw > $r($A['akw']) * $min + $sumaV * .3 * (1 + $tal('akwarysta') * .12) / 60 * min(5, $dt / 60 + .2) + 5) $nie('akwarium'); $k['akw'] = $t; $dochod += $akw; }

    // Ryby: wszystko w siatce i akwarium musi pochodzić z puli, reszta puli mogła zostać sprzedana
    $kl = fn($r) => $r['f'] . '|' . json_encode($r['w']) . '|' . $r['m'] . '|' . (int)$r['o']; $ma = []; foreach ($pula as $r) $ma[$kl($r)][] = $r['v']; foreach ($ma as &$l) rsort($l); unset($l); $zost = 0.0;
    foreach ([...$B['siatka'], ...$B['akw']] as $r) { $q = $kl($r); if (empty($ma[$q])) $nie('ryba znikąd: ' . $r['f']); $x = $ma[$q][0]; if ($r['v'] > $x) $nie('zmieniona cena ryby'); array_shift($ma[$q]); $zost += $x; } $dochod += max(0, $sumaV - $zost);

    // Wydatki: każda nowa rzecz musi być kupiona, wygrana albo podarowana
    $wydatek = 0.0; $wypK = fn($q, $id) => count(array_filter($G['wyprawy'], fn($w) => $w['id'] === $id && $q['wyp'][$id]['k'] >= count($w['kroki']))) > 0;
    $zaDarmo = function (int $i) use ($G, $A, $B, $dal, $wypK, $dar, $darNr) {
        if ($G['wedki'][$i]['admin']) return in_array($i, array_map($darNr, $dar['wedka'] ?? []), true); // wędka admina: tylko dana imiennie
        if ($dal('wedka', $i)) return true; for ($j = 0; $j < $B['fab']['i']; $j++) if ($G['fabula'][$j]['w'] === $i) return true; foreach ($G['wyprawy'] as $w) if ($w['w'] === $i && ($wypK($B, $w['id']) || $dal('wyprawa', $w['id']))) return true; foreach ($G['bestie'] as $id => $b) if ($b['wedka'] === $i && !empty($B['bestie'][$id])) return true; foreach ($G['fala']['wedki'] as $n => $w) if ($w === $i && $B['fala'] >= (int)$n) return true;
        if ($i === $G['tropy']['wedka']) return $B['trop']['n'] >= $G['tropy']['cel'];
        if ($i === 8) return count($B['atlas']) >= count($G['ryby']); if ($i === 98) { foreach ($G['mutacje'] as $q => $m) if ($m['waga'] && empty($B['muty'][$q])) return false; return true; } return $i === 99 && count(array_unique([...$A['wedki'], ...$B['wedki']])) >= 60;
    };
    $kup = function (float $cena, string $co) use (&$wydatek, $nie) { if ($cena <= 0) $nie($co); $wydatek += $cena; };
    foreach (array_diff($B['wedki'], $A['wedki']) as $i) if (!$zaDarmo($i)) { if (!empty($G['wedki'][$i]['do']) && time() > $G['wedki'][$i]['do'] + 120) $nie('wędka limitowana po czasie'); $kup($G['wedki'][$i]['cena'], 'wędka ' . $i); }
    foreach (array_diff($B['lodzie'], $A['lodzie']) as $i) if (!$dal('lodz', $i)) { if (in_array($i, $G['limitowane'], true)) $nie('łódź limitowana'); $kup($G['lodzie'][$i], 'łódź ' . $i); }
    foreach (array_diff($B['stroje'], $A['stroje']) as $i) if (!$dal('stroj', $i)) $kup($G['stroje'][$i], 'strój ' . $i);
    foreach (array_diff($B['kompani'], $A['kompani']) as $i) if (!$dal('kompan', $i) && !($i === 'iskra' && $B['wladcy']) && !($i === 'smoczek' && count($B['wladcy']) >= 9)) $kup($G['kompani'][$i]['cena'], 'kompan ' . $i);
    $wsz = 0; $jedna = 0; foreach ($dar['ulepszenie'] ?? [] as $q) if (!empty($q['wsz'])) $wsz += (int)($q['n'] ?? 0); else $jedna += (int)($q['n'] ?? 0);
    if (!$kom) foreach ($B['ulep'] as $i => $n) { $od = ($A['ulep'][$i] ?? 0) + $wsz; while ($od < $n && $jedna > 0) { $od++; $jedna--; } $W = $G['wedki'][$i]; for (; $od < $n; $od++) $wydatek += zaokr(max(150, ($W['cena'] ?: 900 * pow($W['szcz'] + 1, 5)) * .12) * pow(1.45, $od)); }
    $runDar = 0; foreach ($dar['runa'] ?? [] as $q) $runDar += ($q['w'] ?? null) === '*' ? 999 : 1; foreach ($B['runy'] as $i => $r) if ($r !== ($A['runy'][$i] ?? null) && --$runDar < 0) $wydatek += 2500;
    $nowyDzien = $B['dzien'] !== $A['dzien'] && $B['dzien'] !== ''; if ($nowyDzien) { /* każdy dzień raz: data tylko rośnie i najwyżej o dzień wyprzedza serwer (strefy czasowe) */ if (!preg_match('/^\d{4}-\d\d-\d\d$/', $B['dzien']) || $B['dzien'] < $A['dzien'] || $B['dzien'] > gmdate('Y-m-d', time() + 86400)) $nie('prezent dnia: data ' . $B['dzien']); if ($B['seriaD'] > $A['seriaD'] + 1) $nie('prezent dnia'); $dochod += round($baza * 8 * min(7, $B['seriaD'])); } elseif ($B['seriaD'] > $A['seriaD']) $nie('prezent dnia');
    $falaPlus = $B['fala'] - $A['fala'] - $darN('fala');
    foreach ($G['przynety'] as $id => $p) { $wolne = ($A['przynety'][$id] ?? 0) + ($paczki[$id] ?? 0) + ($id === 'robak' ? ($nowyDzien ? 5 : 0) + ($falaPlus > 0 ? 20 : 0) : 0); foreach ($dar['przyneta'] ?? [] as $q) if (in_array($darNr($q), [$id, '*'], true)) $wolne += (int)($q['n'] ?? 0); if ($kom) $wolne += 100; $wydatek += max(0, ($B['przynety'][$id] ?? 0) + ($przyn[$id] ?? 0) - $wolne) * $p['cena']; }
    foreach ($G['nur'] as $id => $cena) if (!$dal('nurkowanie', $id)) for ($n = $A['nur'][$id] ?? 0; $n < ($B['nur'][$id] ?? 0); $n++) $wydatek += $cena * 4 ** $n;
    if (!$kom) for ($n = $A['akwM'] + $darN('akwarium'); $n < $B['akwM']; $n++) $wydatek += 500 * 4 ** ($n - 4);

    // Postęp: mapy, fabuła, wyprawy, atlas, osiągnięcia
    $mapaDar = -1; foreach ($dar['mapa'] ?? [] as $q) $mapaDar = max($mapaDar, $darNr($q) === '*' ? 99 : (int)$darNr($q) * ((int)$darNr($q) < $G['TAJNE'] ? 1 : 0)); if ($kom) $mapaDar = 99; $dal2 = $B['dalej'] - max($A['dalej'], min($B['dalej'], $mapaDar)); if ($dal2 > 0) $wez('mapa', $dal2);
    foreach (array_diff($B['mapy'], $A['mapy']) as $i) if (!$dal('mapa', $i)) $nie('mapa ' . $i);
    $pasuje = function (array $q) use ($polow, $skarby, $dostawy) { if ($q['t'] === 'skarb') return $skarby; if ($q['t'] === 'dostawa') return $dostawy; $n = 0; foreach ($polow as $p) $n += match ($q['t']) { 'rzad' => $p['q']['r'] >= $q['r'], 'strefa' => $p['q']['z'] === $q['z'], 'mut' => (bool)$p['m'], 'olb' => $p['o'], 'styl' => ($p['q']['st'] ?? null) === $q['s'], default => true } ? 1 : 0; return $n; };
    $krok = function (array $q, int $mial, int $cel, string $co) use ($pasuje, $B, $G, $nie, &$wydatek) { if ($q['t'] === 'atlas') { if (count($B['atlas']) < $cel) $nie($co); } elseif ($q['t'] === 'gatunki') { if (count(array_filter(array_keys($B['atlas']), fn($f) => $G['ryby'][$f]['z'] >= $G['TAJNE'] && $G['ryby'][$f]['w'])) < $cel) $nie($co); } elseif ($q['t'] === 'plyn') { if ($B['dalej'] < $q['z'] && $B['fala'] < 1) $nie($co); } elseif ($q['t'] === 'daj') $wydatek += $cel; elseif ($cel - $mial > $pasuje($q)) $nie($co); };
    $fabDar = $kom ? 999 : $darN('fabula'); foreach ($dar['fabula'] ?? [] as $q) if (!empty($q['wsz'])) $fabDar = 999; // rozdziały ukończone przez admina
    for ($i = $A['fab']['i']; $i < $B['fab']['i']; $i++) { $q = $G['fabula'][$i]; if (--$fabDar < 0) $krok($q, $i === $A['fab']['i'] ? $A['fab']['ile'] : 0, $q['cel'], 'fabuła'); $dochod += $q['nag']; $xp += 60 * ($i + 1); }
    if ($B['fab']['i'] < count($G['fabula']) && $B['fab']['i'] >= $A['fab']['i']) { $q = $G['fabula'][$B['fab']['i']]; if (!in_array($q['t'], ['atlas', 'plyn'], true) && $B['fab']['ile'] - ($B['fab']['i'] === $A['fab']['i'] ? $A['fab']['ile'] : 0) > $pasuje($q)) $nie('fabuła'); }
    foreach ($G['wyprawy'] as $w) { if ($dal('wyprawa', $w['id'])) continue; $a = $A['wyp'][$w['id']]; $b = $B['wyp'][$w['id']]; for ($i = $a['k']; $i < $b['k']; $i++) { $krok($w['kroki'][$i], $i === $a['k'] ? $a['ile'] : 0, $w['kroki'][$i]['cel'], 'wyprawa ' . $w['id']); $xp += 80 * ($w['po'] + 1); } if ($b['k'] < count($w['kroki']) && $b['k'] >= $a['k'] && $b['ile'] - ($b['k'] === $a['k'] ? $a['ile'] : 0) > $pasuje($w['kroki'][$b['k']])) $nie('wyprawa ' . $w['id']); }
    foreach (array_diff_key($B['atlas'], $A['atlas'], $dzis['gat']) as $f => $x) if (!$dal('atlas', $f)) $nie('atlas ' . $f); foreach (array_diff_key($B['muty'], $A['muty'], $dzis['mut']) as $m => $x) if (!$dal('muty', $m)) $nie('kolekcja ' . $m);
    foreach ($B['wladcy'] as $i => $n) if ($n > ($A['wladcy'][$i] ?? 0) + ($dzis['boss'][$i] ?? 0)) $nie('władca'); foreach ($B['bestie'] as $i => $n) if ($n > ($A['bestie'][$i] ?? 0) + ($dzis['bestia'][$i] ?? 0)) $nie('bestia');
    foreach (array_diff($B['relikty'], $A['relikty']) as $i) if (!$dal('relikt', $i) && empty($relOk[$i])) $nie('relikt'); foreach ($B['med'] as $i => $n) { $x = $kom ? 1 : 0; foreach ($dar['puchar'] ?? [] as $q) if (in_array($darNr($q), [$i, '*'], true)) $x++; if ($n > ($A['med'][$i] ?? 0) + ($tury[$i] ?? 0) + $x) $nie('puchar'); }
    if ($B['nurIle'] > $A['nurIle'] + $nurki) $nie('nurkowanie'); if ($B['zlowione'] > $A['zlowione'] + count($dz)) $nie('licznik ryb'); if ($B['dania'] > $A['dania'] + max(0, count($pula) - count($B['siatka']) - count($B['akw']))) $nie('dania');
    $perk = 0; foreach ($dar['perk'] ?? [] as $q) $perk += max(1, min(15, (int)($q['n'] ?? 1))) * ($darNr($q) === '*' ? count($G['talenty']) : 1); if ($kom) $perk += 15 * count($G['talenty']); if ($B['perkiX'] > $A['perkiX'] + $darN('perki') + $perk) $nie('punkty perków');
    $pkt = $B['poz'] - 1 + $B['perkiX']; $lim = $G['TAL_MAX']; foreach ($G['wyprawy'] as $w) if ($wypK($B, $w['id'])) { $pkt += $w['pkt']; $lim = max($lim, $w['perk']); } if (array_sum($B['tal']) > $pkt || ($B['tal'] && max($B['tal']) > $lim)) $nie('perki');
    if (count($B['nast']) > count($nast) || array_diff($B['nast'], $nast)) $nie('ryba w kolejce');

    // Poziom i doświadczenie
    $darP = $darN('poziom'); $xpMax = xpRazem($A['poz'], $A['xp']) + $xp * 1.0001 + $darN('xp') + ($darP ? xpRazem($B['poz'], 0) - xpRazem(max(1, $B['poz'] - $darP), 0) : 0) + 2; if (xpRazem($B['poz'], $B['xp']) > $xpMax) $nie('doświadczenie'); for ($p = $A['poz'] + 1; $p <= $B['poz']; $p++) $dochod += 20 * $p;
    // Osiągnięcia wypłacają premie
    $n = ['zlow' => $B['zlowione'], 'atlas' => count($B['atlas']), 'mut' => count($B['muty']), 'wedki' => count(array_unique([...$A['wedki'], ...$B['wedki']])), 'lodzie' => count(array_unique([...$A['lodzie'], ...$B['lodzie']])), 'poz' => $B['poz'], 'wladcy' => count($B['wladcy']), 'kompani' => count($B['kompani']), 'nurki' => $B['nurIle'], 'relikty' => count($B['relikty']), 'puchary' => array_sum($B['med']), 'dania' => $B['dania'], 'fale' => $B['fala'], 'bestie' => count($B['bestie']), 'stroje' => count($B['stroje']), 'wyprawy' => count(array_filter($G['wyprawy'], fn($w) => $B['wyp'][$w['id']]['k'] >= count($w['kroki']))), 'tropy' => $B['trop']['n'], 'pogodowe' => count(array_filter(array_keys($B['atlas']), fn($f) => in_array($G['ryby'][$f]['w'] ?? 0, ['wiatr', 'zacmienie', 'przyplyw'], true)))];
    foreach ($G['osi'] as [$id, $progi]) for ($i = $A['osi'][$id] ?? 0; $i < ($B['osi'][$id] ?? 0); $i++) { if (!isset($progi[$i]) || $n[$id] < $progi[$i]) $nie('osiągnięcie ' . $id); $dochod += round(60 * 7 ** min(7, $i + 1)); }

    // Rachunek końcowy
    $dochod += $darN('kasa'); $masz = $A['kasa'] + $dochod - $wydatek;
    if ($falaPlus > 0) { if ($falaPlus > 1 || max($A['dalej'], $B['dalej']) < $G['TAJNE'] - 1) $nie('Nowa Fala'); $koszt = 25e6 * 2.5 ** ($B['fala'] - 1); if ($masz + 5 < $koszt) $nie('Nowa Fala bez monet'); $masz = $masz - $koszt + 1000 * $B['fala']; $masz = max($masz, 1000 * $B['fala']); }
    if ($B['kasa'] > $masz + 5) $nie('monety: jest ' . round($B['kasa']) . ', może być ' . round($masz));
    foreach (array_keys($k['losy'] ?? []) as $i) if ($i <= $losDo) unset($k['losy'][$i]); $k['t'] = $t;
}
function otwarte(array $s, int $i): bool { if (in_array($i, $s['mapy'], true)) return true; static $otw = null; if ($otw === null) { $otw = []; foreach (gra()['wyprawy'] as $w) foreach ($w['kroki'] as $j => $q) if (isset($q['otw'])) $otw[$q['otw']][] = [$w['id'], $j]; } foreach ($otw[$i] ?? [] as [$id, $j]) if ($s['wyp'][$id]['k'] > $j) return true; return false; }
