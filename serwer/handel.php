<?php
// Handel: obie strony wykładają rzeczy, obie potwierdzają, a serwer zamienia je w obu zapisach naraz.
// Numer ostatniej wymiany („hid”) jest w kontroli gracza. Zapis gry, która jeszcze o niej nie wie, jest odrzucany.
declare(strict_types=1);

// Nagród z questów, bestii i Nowej Fali nie można oddać, bo gra dałaby je drugi raz za darmo
function naWymiane(): array {
    static $w = null; if ($w) return $w; $G = gra(); $nie = [0, 8, 98, 99, ...array_column($G['fabula'], 'w'), ...array_column($G['wyprawy'], 'w'), ...array_column($G['bestie'], 'wedka'), ...array_values($G['fala']['wedki'])];
    $w = ['wedki' => [], 'lodzie' => [], 'kompani' => [], 'stroje' => []];
    foreach ($G['wedki'] as $i => $q) if ($q['cena'] > 0 && !in_array($i, $nie, true)) $w['wedki'][] = $i; foreach ($G['lodzie'] as $i => $c) if ($i && $c > 0) $w['lodzie'][] = $i;
    foreach ($G['kompani'] as $k => $q) if ($q['cena'] > 0 && !in_array($k, ['iskra', 'smoczek'], true)) $w['kompani'][] = $k; foreach ($G['stroje'] as $k => $c) if ($c > 0 && $k !== 'klasyk') $w['stroje'][] = $k; return $w;
}
function czystaOferta(mixed $d): array {
    $d = is_array($d) ? $d : []; $o = ['kasa' => floor(liczba($d['kasa'] ?? 0, 0, 1e12, 0)), 'ryby' => [], 'przynety' => []];
    foreach (naWymiane() as $k => $l) $o[$k] = array_values(array_unique(array_filter(is_array($d[$k] ?? null) ? $d[$k] : [], fn($q) => in_array($q, $l, true))));
    foreach (array_slice(is_array($d['ryby'] ?? null) ? $d['ryby'] : [], 0, 20) as $r) if (is_array($r) && is_string($r['f'] ?? null) && ryba($r['f'])) $o['ryby'][] = ['f' => $r['f'], 'w' => liczba($r['w'] ?? 0, 0, 1e9, 0), 'v' => liczba($r['v'] ?? 0, 0, 1e15, 0), 'm' => is_string($r['m'] ?? null) && isset(gra()['mutacje'][$r['m']]) ? $r['m'] : null, 'o' => !empty($r['o'])];
    foreach (gra()['przynety'] as $k => $q) { $n = (int)liczba(is_array($d['przynety'] ?? null) ? $d['przynety'][$k] ?? 0 : 0, 0, 1e6, 0); if ($n) $o['przynety'][$k] = $n; } return $o;
}
function pustaOferta(array $o): bool { foreach ($o as $q) if ($q) return false; return true; }
function taSama(object $r, array $q): bool { return ($r->f ?? null) === $q['f'] && (float)($r->w ?? 0) === (float)$q['w'] && round((float)($r->v ?? 0)) === round((float)$q['v']) && ($r->m ?? null) === $q['m'] && !empty($r->o) === $q['o']; }

/** Zabiera rzeczy z jednego zapisu i dokłada do drugiego. Gdy czegoś brakuje, przerywa całość. */
function przenies(object $z, object $do, array $o, string $kto, string $komu): array {
    foreach ([$z, $do] as $q) { foreach (['siatka', 'wedki', 'lodzie', 'kompani', 'stroje'] as $k) if (!is_array($q->$k ?? null)) $q->$k = []; foreach (['przynety', 'ulep', 'runy'] as $k) if (!is_object($q->$k ?? null)) $q->$k = (object)(array)($q->$k ?? []); $q->kasa = (float)($q->kasa ?? 0); }
    if ($z->kasa < $o['kasa']) blad("$kto nie ma tylu monet."); if ($do->kasa + $o['kasa'] > 1e12) blad("$komu nie zmieści tylu monet."); $z->kasa -= $o['kasa']; $do->kasa += $o['kasa'];
    foreach ($o['ryby'] as $r) { $jest = false; foreach ($z->siatka as $i => $q) if (is_object($q) && taSama($q, $r)) { array_splice($z->siatka, $i, 1); $jest = true; break; } if (!$jest) blad("$kto nie ma już jednej z ryb."); $do->siatka[] = (object)($r + ['z' => false]); }
    foreach (['wedki' => ['wędkę', 'wedka', 0], 'lodzie' => ['łódź', 'lodz', 0], 'kompani' => ['kompana', 'kompan', null], 'stroje' => ['strój', 'stroj', 'klasyk']] as $k => [$n, $teraz, $bez]) foreach ($o[$k] as $i) {
        if (!in_array($i, $z->$k, true)) blad("$kto nie ma już jednej z rzeczy."); if (in_array($i, $do->$k, true)) blad("$komu ma już tę $n. Wybierz coś innego.");
        $z->$k = array_values(array_filter($z->$k, fn($q) => $q !== $i)); $do->$k[] = $i; if (($z->$teraz ?? null) === $i) $z->$teraz = $bez;
        // Ulepszenia i runa idą razem z wędką
        if ($k === 'wedki') foreach (['ulep', 'runy'] as $u) if (isset($z->$u->{(string)$i})) { $o[$u][$i] = $do->$u->{(string)$i} = $z->$u->{(string)$i}; unset($z->$u->{(string)$i}); }
    }
    foreach ($o['przynety'] as $k => $n) { if (($z->przynety->$k ?? 0) < $n) blad("$kto nie ma tylu przynęt."); $z->przynety->$k -= $n; if ($z->przynety->$k <= 0) { unset($z->przynety->$k); if (($z->przyneta ?? null) === $k) $z->przyneta = null; } $do->przynety->$k = ($do->przynety->$k ?? 0) + $n; }
    return $o;
}

function mojHandel(int $id): ?array { return wiersz("SELECT * FROM handel WHERE (a = ? OR b = ?) AND stan IN ('prosba', 'trwa') ORDER BY id DESC LIMIT 1" . (mysql() && baza()->inTransaction() ? ' FOR UPDATE' : ''), [$id, $id]); }
function koniecHandlu(int $nr): void { pytaj("UPDATE handel SET stan = 'koniec' WHERE id = ? AND stan IN ('prosba', 'trwa')", [$nr]); }
function widokHandlu(int $id): ?array {
    $t = microtime(true); $h = mojHandel($id); if (!$h) return null; $ja = (int)$h['a'] === $id ? 'a' : 'b'; $on = $ja === 'a' ? 'b' : 'a'; $g = wiersz('SELECT nick, widziany FROM gracze WHERE id = ?', [$h[$on]]);
    if (!$g || $g['widziany'] < $t - 15 || ($h['stan'] === 'prosba' && $h['czas'] < $t - 30)) { koniecHandlu((int)$h['id']); return null; }
    return ['id' => (int)$h['id'], 'stan' => $h['stan'], 'kto' => $g['nick'], 'moja' => $ja === 'a', 'dajesz' => json_decode($h["oferta_$ja"], true), 'dostajesz' => json_decode($h["oferta_$on"], true), 'okJa' => (bool)$h["ok_$ja"], 'okOn' => (bool)$h["ok_$on"], 'wersja' => (int)$h['wersja'], 'swieza' => $h['zmiana'] > $t - 2];
}
// Ostatnia wymiana, o której gra tego gracza jeszcze nie wie
function wynikHandlu(array $g, mixed $hid): ?array {
    $k = (int)((json_decode((string)$g['kontrola'], true) ?: [])['hid'] ?? 0); if (!$k || $k === (int)liczba($hid, 0, 1e15, 0)) return null; $h = wiersz("SELECT * FROM handel WHERE id = ? AND stan = 'gotowe'", [$k]); if (!$h) return null;
    $ja = (int)$h['a'] === (int)$g['id'] ? 'a' : 'b'; return ['id' => $k, 'dalem' => json_decode($h["oferta_$ja"], true), 'dostalem' => json_decode($h['oferta_' . ($ja === 'a' ? 'b' : 'a')], true)];
}

function handel(array $g, array $d): array {
    $id = (int)$g['id']; $co = $d['co'] ?? ''; $t = microtime(true); if ($co === 'zapros') hamulec("handel:$id", 12, 60);
    razem(function () use ($g, $d, $id, $co, $t) {
        $h = mojHandel($id); $ja = $h && (int)$h['a'] === $id ? 'a' : 'b'; $on = $ja === 'a' ? 'b' : 'a';
        if ($co === 'zapros') {
            $k = wiersz('SELECT id, nick FROM gracze WHERE id = ? AND ban = 0 AND widziany > ?', [(int)liczba($d['gracz'] ?? 0, 0, 1e15, 0), $t - ONLINE_S]); if (!$k || (int)$k['id'] === $id) blad('Tego gracza nie ma teraz online.');
            if ($h && $h['stan'] === 'trwa') blad('Najpierw skończ obecny handel.'); if ($h && $h['stan'] === 'prosba' && $ja === 'b') blad('Najpierw odpowiedz na zaproszenie do handlu.'); if ($h) koniecHandlu((int)$h['id']);
            if (mojHandel((int)$k['id'])) blad($k['nick'] . ' już z kimś handluje. Spróbuj za chwilę.'); proba("handel:$id"); pytaj('DELETE FROM handel WHERE czas < ?', [$t - 86400]); $p = json_encode(czystaOferta([]));
            pytaj("INSERT INTO handel (a, b, stan, oferta_a, oferta_b, ok_a, ok_b, wersja, czas, zmiana) VALUES (?, ?, 'prosba', ?, ?, 0, 0, 1, ?, ?)", [$id, $k['id'], $p, $p, $t, $t]); return;
        }
        if (!$h || (int)$h['id'] !== (int)liczba($d['nr'] ?? 0, 0, 1e15, 0)) { if ($co === 'koniec') return; blad('Ten handel już się skończył.'); }
        if ($co === 'koniec') { koniecHandlu((int)$h['id']); return; }
        if ($co === 'przyjmij') { if ($h['stan'] !== 'prosba' || $ja !== 'b') blad('Nie ma czego przyjąć.'); pytaj("UPDATE handel SET stan = 'trwa', zmiana = ? WHERE id = ?", [$t, $h['id']]); return; }
        if ($h['stan'] !== 'trwa') blad('Druga osoba jeszcze nie przyjęła zaproszenia.');
        if ($co === 'oferta') { // każda zmiana kasuje oba potwierdzenia
            $o = czystaOferta($d['oferta'] ?? []); $z = json_decode((string)$g['zapis']); $p = json_decode((string)wartosc('SELECT zapis FROM gracze WHERE id = ?', [$h[$on]])); if (!is_object($z) || !is_object($p)) blad('Serwer nie ma jeszcze zapisu. Spróbuj za chwilę.');
            $p->kasa = 0; przenies($z, $p, $o, 'Twoja postać', 'Druga osoba'); pytaj("UPDATE handel SET oferta_$ja = ?, ok_a = 0, ok_b = 0, wersja = wersja + 1, zmiana = ? WHERE id = ?", [json_encode($o), $t, $h['id']]); return;
        }
        if ($co === 'cofnij') { pytaj("UPDATE handel SET ok_$ja = 0 WHERE id = ?", [$h['id']]); return; }
        if ($co !== 'ok') blad('Nieznane polecenie.', 404);
        if ((int)$h['wersja'] !== (int)liczba($d['wersja'] ?? 0, 0, 1e15, 0) || $h['zmiana'] > $t - 2) blad('Oferta właśnie się zmieniła. Sprawdź ją jeszcze raz.');
        $A = json_decode($h['oferta_a'], true); $B = json_decode($h['oferta_b'], true); if (pustaOferta($A) && pustaOferta($B)) blad('Najpierw dodajcie coś do wymiany.');
        if (!$h["ok_$on"]) { pytaj("UPDATE handel SET ok_$ja = 1 WHERE id = ?", [$h['id']]); return; }
        // Obie strony się zgodziły: zmieniamy oba zapisy w jednej transakcji
        $l = []; $ids = [(int)$h['a'], (int)$h['b']]; sort($ids); foreach ($ids as $i) { $q = wiersz('SELECT id, nick, zapis, kontrola FROM gracze WHERE id = ?' . (mysql() ? ' FOR UPDATE' : ''), [$i]); $q['z'] = json_decode((string)$q['zapis']); if (!is_object($q['z'])) blad('Brakuje zapisu gracza ' . $q['nick'] . '.'); $l[$i] = $q; }
        $a = $l[(int)$h['a']]; $b = $l[(int)$h['b']]; $A = przenies($a['z'], $b['z'], $A, $a['nick'], $b['nick']); $B = przenies($b['z'], $a['z'], $B, $b['nick'], $a['nick']);
        foreach ([$a, $b] as $q) { $k = json_decode((string)$q['kontrola'], true) ?: []; $k['hid'] = (int)$h['id']; $s = json_encode($q['z'], JSON_UNESCAPED_UNICODE); if ($s === false || strlen($s) > ZAPIS_MAX) blad('Zapis gracza ' . $q['nick'] . ' byłby za duży.'); pytaj('UPDATE gracze SET zapis = ?, kontrola = ?, kasa = ? WHERE id = ?', [$s, json_encode($k), (float)$q['z']->kasa, $q['id']]); }
        pytaj("UPDATE handel SET stan = 'gotowe', ok_a = 1, ok_b = 1, oferta_a = ?, oferta_b = ? WHERE id = ?", [json_encode($A), json_encode($B), $h['id']]);
        $op = fn($o) => implode(', ', array_filter([$o['kasa'] ? number_format($o['kasa'], 0, '', ' ') . ' monet' : '', count($o['ryby']) ? 'ryby: ' . count($o['ryby']) : '', count($o['wedki']) ? 'wędki: ' . count($o['wedki']) : '', count($o['lodzie']) ? 'łodzie: ' . count($o['lodzie']) : '', count($o['kompani']) ? 'kompani: ' . count($o['kompani']) : '', count($o['stroje']) ? 'stroje: ' . count($o['stroje']) : '', $o['przynety'] ? 'przynęty: ' . array_sum($o['przynety']) : ''])) ?: 'nic';
        dziennik('Handel: ' . $a['nick'] . ' (' . $op($A) . ') i ' . $b['nick'] . ' (' . $op($B) . ')');
    });
    return ['handel' => widokHandlu($id)];
}
