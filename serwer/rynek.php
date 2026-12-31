<?php
// Rynek: gracz wystawia jedną rzecz za monety albo za inną rzecz. Rzecz od razu schodzi z jego zapisu i czeka w ofercie,
// a zapłata czeka na odebranie. Każda zmiana zapisu dostaje numer wymiany („hid”), tak samo jak handel.
declare(strict_types=1);
const RYNEK_MAX = 10;

// Opis rzeczy, za którą można coś oddać: ['k' => rodzaj, 'q' => numer, klucz albo gatunek ryby]
function czystaZamiana(mixed $d): ?array {
    if (!is_array($d)) return null; $k = $d['k'] ?? ''; $q = $d['q'] ?? null;
    if ($k === 'ryby') return is_string($q) && ryba($q) ? ['k' => $k, 'q' => $q] : null;
    return is_string($k) && isset(naWymiane()[$k]) && in_array($q, naWymiane()[$k], true) ? ['k' => $k, 'q' => $q] : null;
}
function ileRzeczy(array $o): int { return ($o['kasa'] ? 1 : 0) + count($o['ryby']) + count($o['przynety']) + count($o['wedki']) + count($o['lodzie']) + count($o['kompani']) + count($o['stroje']); }
// Udawany zapis, w którym leżą rzeczy z oferty
function skrytka(array $o): object { return json_decode(json_encode(['kasa' => $o['kasa'], 'siatka' => $o['ryby'], 'wedki' => $o['wedki'], 'lodzie' => $o['lodzie'], 'kompani' => $o['kompani'], 'stroje' => $o['stroje'], 'przynety' => (object)$o['przynety'], 'ulep' => (object)($o['ulep'] ?? []), 'runy' => (object)($o['runy'] ?? [])])); }
/** Zabiera graczowi $daje, dokłada $bierze i zapisuje to jako wymianę. Zwraca rzeczy, które zeszły z zapisu. */
function zmienZapis(int $id, array $daje, array $bierze, mixed $hid): array {
    $q = wiersz('SELECT id, nick, zapis, kontrola FROM gracze WHERE id = ?' . (mysql() ? ' FOR UPDATE' : ''), [$id]); $z = json_decode((string)$q['zapis']); if (!is_object($z)) blad('Serwer nie ma jeszcze twojego zapisu. Spróbuj za chwilę.');
    $k = json_decode((string)$q['kontrola'], true) ?: []; if ((int)($k['hid'] ?? 0) !== (int)liczba($hid, 0, 1e15, 0)) blad('Chwila, kończymy poprzednią wymianę. Spróbuj jeszcze raz.', 425);
    $kosz = skrytka(czystaOferta([])); $daje = przenies($z, $kosz, $daje, 'Twoja postać', 'Rynek'); $bierze = przenies(skrytka($bierze), $z, $bierze, 'Rynek', 'Twoja postać'); $t = microtime(true);
    pytaj("INSERT INTO handel (a, b, stan, oferta_a, oferta_b, ok_a, ok_b, wersja, czas, zmiana) VALUES (?, 0, 'gotowe', ?, ?, 1, 1, 1, ?, ?)", [$id, json_encode($daje), json_encode($bierze), $t, $t]);
    $k['hid'] = (int)baza()->lastInsertId(); $s = json_encode($z, JSON_UNESCAPED_UNICODE); if ($s === false || strlen($s) > ZAPIS_MAX) blad('Twój zapis byłby za duży.');
    pytaj('UPDATE gracze SET zapis = ?, kontrola = ?, kasa = ? WHERE id = ?', [$s, json_encode($k), (float)$z->kasa, $id]); return $daje;
}
function listaRynku(int $id): array {
    $w = fn($q) => ['id' => (int)$q['id'], 'kto' => $q['nick'], 'stan' => $q['stan'], 'rzecz' => json_decode($q['rzecz'], true), 'kasa' => (float)$q['kasa'], 'za' => json_decode((string)$q['za'], true), 'czas' => (float)$q['czas']];
    $s = 'SELECT r.*, g.nick FROM rynek r JOIN gracze g ON g.id = r.gracz WHERE ';
    return ['oferty' => array_map($w, pytaj($s . "r.stan = 'trwa' AND g.ban = 0 AND r.gracz <> ? ORDER BY r.id DESC LIMIT 300", [$id])->fetchAll()), 'moje' => array_map($w, pytaj($s . "r.gracz = ? AND r.stan IN ('trwa', 'sprzedane') ORDER BY r.stan, r.id DESC", [$id])->fetchAll())];
}
function rynek(array $g, array $d): array {
    $id = (int)$g['id']; $co = $d['co'] ?? 'lista'; if ($co === 'lista') return ['rynek' => listaRynku($id)]; hamulec("rynek:$id", 40, 60); proba("rynek:$id");
    razem(function () use ($g, $d, $id, $co) {
        $t = microtime(true); $pusta = czystaOferta([]); $hid = $d['hid'] ?? 0;
        if ($co === 'wystaw') {
            if ((int)wartosc("SELECT COUNT(*) FROM rynek WHERE gracz = ? AND stan IN ('trwa', 'sprzedane')", [$id]) >= RYNEK_MAX) blad('Możesz mieć najwyżej ' . RYNEK_MAX . ' ofert. Wycofaj którąś albo odbierz zapłatę.');
            $o = czystaOferta($d['rzecz'] ?? []); if ($o['kasa'] || ileRzeczy($o) !== 1) blad('Wybierz jedną rzecz do wystawienia.'); $kasa = floor(liczba($d['kasa'] ?? 0, 0, 1e12, 0)); $za = czystaZamiana($d['za'] ?? null);
            if (($kasa > 0) === ($za !== null)) blad('Podaj cenę w monetach albo rzecz, którą chcesz w zamian.'); $o = zmienZapis($id, $o, $pusta, $hid);
            pytaj("INSERT INTO rynek (gracz, stan, rzecz, kasa, za, zaplata, czas) VALUES (?, 'trwa', ?, ?, ?, NULL, ?)", [$id, json_encode($o), $kasa, $za ? json_encode($za) : null, $t]); return;
        }
        $r = wiersz('SELECT r.*, g.nick, g.ban FROM rynek r JOIN gracze g ON g.id = r.gracz WHERE r.id = ?' . (mysql() ? ' FOR UPDATE' : ''), [(int)liczba($d['nr'] ?? 0, 0, 1e15, 0)]); $moja = $r && (int)$r['gracz'] === $id;
        if ($co === 'odbierz') { if (!$moja || $r['stan'] !== 'sprzedane') blad('Nie ma tu czego odebrać.'); zmienZapis($id, $pusta, json_decode($r['zaplata'], true), $hid); pytaj("UPDATE rynek SET stan = 'odebrane' WHERE id = ?", [$r['id']]); return; }
        if (!$r || $r['stan'] !== 'trwa') blad('Tej oferty już nie ma.'); $rzecz = json_decode($r['rzecz'], true);
        if ($co === 'wycofaj') { if (!$moja) blad('To nie twoja oferta.'); zmienZapis($id, $pusta, $rzecz, $hid); pytaj("UPDATE rynek SET stan = 'wycofane' WHERE id = ?", [$r['id']]); return; }
        if ($co !== 'kup') blad('Nieznane polecenie.', 404); if ($moja) blad('To twoja oferta.'); if ($r['ban']) blad('Tej oferty już nie ma.');
        $za = json_decode((string)$r['za'], true); $place = $pusta;
        if (!$za) $place['kasa'] = (float)$r['kasa'];
        elseif ($za['k'] === 'ryby') { $place['ryby'] = array_slice(czystaOferta(['ryby' => [$d['ryba'] ?? null]])['ryby'], 0, 1); if (!$place['ryby'] || $place['ryby'][0]['f'] !== $za['q']) blad('Sprzedawca chce innej ryby.'); }
        else $place[$za['k']] = [$za['q']];
        $place = zmienZapis($id, $place, $rzecz, $hid); pytaj("UPDATE rynek SET stan = 'sprzedane', zaplata = ? WHERE id = ?", [json_encode($place), $r['id']]);
        dziennik('Rynek: ' . $g['nick'] . ' kupuje od ' . $r['nick'] . ' (oferta ' . $r['id'] . ', ' . ($za ? 'wymiana' : number_format((float)$r['kasa'], 0, '', ' ') . ' monet') . ')');
    });
    $n = wiersz('SELECT id, kontrola FROM gracze WHERE id = ?', [$id]); return ['rynek' => listaRynku($id), 'wynik' => wynikHandlu($n, $d['hid'] ?? 0)];
}
