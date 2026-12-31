<?php
// Baza (SQLite albo MySQL), sesje i wspólne funkcje serwera Spławika.
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/kontrola.php';
require_once __DIR__ . '/swiat.php';
require_once __DIR__ . '/handel.php';
require_once __DIR__ . '/rynek.php';

const ONLINE_S = 8;            // po tylu sekundach ciszy gracz znika z mapy
const ZAPIS_MAX = 1500000;     // największy zapis gry w bajtach
const TYPY_PREZENTOW = ['kasa', 'xp', 'poziom', 'perki', 'wedka', 'ryba', 'nastepna', 'kompan', 'stroj', 'lodz', 'przyneta', 'mapa', 'runa', 'ulepszenie', 'perk', 'relikt', 'puchar', 'danie', 'nurkowanie', 'akwarium', 'wyprawa', 'fala', 'komplet', 'fabula', 'zlecenia', 'atlas', 'muty', 'skarb', 'listy', 'zguby', 'zwierzaki', 'znaczki'];
const TYTULY = ['ceo', 'admin', 'dev', 'mod', 'media', 'minimedia', 'tester', 'vip']; // nazwy i kolory są w dane10.js
const TYPY_EVENTOW = ['wydarzenie', 'mutacja', 'mnoznik', 'pogoda', 'lowy', 'wladca'];

// serwer/config.php zapisuje instalator. Bez niego gra używa pliku SQLite.
function config(): array { static $c = null; if ($c === null) { $p = __DIR__ . '/config.php'; $c = !getenv('SPLAWIK_DB') && is_file($p) ? (array)require $p : ['typ' => 'sqlite']; } return $c; }
function mysql(): bool { return config()['typ'] === 'mysql'; }
const BAZA_WERSJA = 7; // 3: adresy IP graczy i bany IP, 4: handel, 5: rynek, 6: wspólny połów, 7: Turniej Graczy
function schemat(bool $my): array {
    $id = $my ? 'BIGINT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'; $k = $my ? 'VARCHAR(190) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin' : 'TEXT'; $d = $my ? 'DOUBLE' : 'REAL'; $t = $my ? 'MEDIUMTEXT' : 'TEXT'; $i = $my ? 'BIGINT' : 'INTEGER'; $e = $my ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4' : '';
    $tab = [
        "gracze (id $id, nick $k NOT NULL, klucz $k NOT NULL UNIQUE, haslo $k NOT NULL, zapis $t, kontrola $t, poziom $i NOT NULL DEFAULT 1, kasa $d NOT NULL DEFAULT 0, karta $k, ban $i NOT NULL DEFAULT 0, pisze $i NOT NULL DEFAULT 0, stan $t, widziany $d NOT NULL DEFAULT 0, utworzony $i NOT NULL)",
        "sesje (skrot $k PRIMARY KEY, gracz $i, admin $i NOT NULL DEFAULT 0, wygasa $i NOT NULL, FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)",
        "prezenty (id $id, gracz $i NOT NULL, typ $k NOT NULL, dane $t NOT NULL, czas $i NOT NULL, FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)",
        "eventy (id $id, typ $k NOT NULL, dane $t NOT NULL, koniec $d NOT NULL)",
        "wiadomosci (id $id, gracz $i, do_kogo $i, nadawca $k NOT NULL, tekst $t NOT NULL, sekundy $i NOT NULL, czas $d NOT NULL)",
        "adresy (gracz $i NOT NULL, ip $k NOT NULL, pierwszy $i NOT NULL, ostatni $i NOT NULL, PRIMARY KEY (gracz, ip), FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)", "bany_ip (ip $k PRIMARY KEY, czas $i NOT NULL)",
        "handel (id $id, a $i NOT NULL, b $i NOT NULL, stan $k NOT NULL, oferta_a $t NOT NULL, oferta_b $t NOT NULL, ok_a $i NOT NULL, ok_b $i NOT NULL, wersja $i NOT NULL, czas $d NOT NULL, zmiana $d NOT NULL)",
        "rynek (id $id, gracz $i NOT NULL, stan $k NOT NULL, rzecz $t NOT NULL, kasa $d NOT NULL, za $t, zaplata $t, czas $d NOT NULL, FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)",
        "polow (dzien $i NOT NULL, gracz $i NOT NULL, ile $i NOT NULL, nagr $i NOT NULL DEFAULT 0, PRIMARY KEY (dzien, gracz), FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)",
        "turg (nr $i NOT NULL, gracz $i NOT NULL, pkt $i NOT NULL, ryby $i NOT NULL, nagr $i NOT NULL DEFAULT 0, PRIMARY KEY (nr, gracz), FOREIGN KEY (gracz) REFERENCES gracze(id) ON DELETE CASCADE)",
        "ustawienia (klucz $k PRIMARY KEY, wartosc $t NOT NULL)", "proby (klucz $k NOT NULL, czas $i NOT NULL)", "dziennik (id $id, czas $i NOT NULL, opis $t NOT NULL)"];
    return array_map(fn($q) => "CREATE TABLE IF NOT EXISTS $q$e", $tab);
}
function polacz(array $c): PDO {
    $o = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5];
    if ($c['typ'] === 'mysql') return new PDO('mysql:host=' . $c['host'] . ';port=' . (int)($c['port'] ?? 3306) . (($c['baza'] ?? '') !== '' ? ';dbname=' . $c['baza'] : '') . ';charset=utf8mb4', $c['uzytkownik'], $c['haslo'], $o + [PDO::ATTR_EMULATE_PREPARES => false]);
    $plik = getenv('SPLAWIK_DB') ?: __DIR__ . '/dane/splawik.sqlite'; if (!is_dir(dirname($plik))) mkdir(dirname($plik), 0700, true);
    $db = new PDO('sqlite:' . $plik, null, null, $o); $db->exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON;'); return $db;
}
// Zakłada tabele. Zmiana tabel: podbij BAZA_WERSJA i dopisz krok dla starszych baz.
function zalozTabele(PDO $db, bool $my): void {
    foreach (schemat($my) as $q) $db->exec($q);
    if (!$my) { foreach (['gracze_widziany ON gracze(widziany)', 'prezenty_gracz ON prezenty(gracz)', 'proby_klucz ON proby(klucz, czas)'] as $q) $db->exec("CREATE INDEX IF NOT EXISTS $q");
        if (!in_array('kontrola', array_column($db->query('PRAGMA table_info(gracze)')->fetchAll(), 'name'), true)) $db->exec('ALTER TABLE gracze ADD COLUMN kontrola TEXT'); $db->exec('CREATE INDEX IF NOT EXISTS adresy_ip ON adresy(ip)'); $db->exec('PRAGMA user_version=' . BAZA_WERSJA); }
    else $db->exec("REPLACE INTO ustawienia (klucz, wartosc) VALUES ('baza_wersja', '" . BAZA_WERSJA . "')");
}
function baza(): PDO {
    static $db = null; if ($db) return $db; $db = polacz(config());
    if (!mysql() && (int)$db->query('PRAGMA user_version')->fetchColumn() < BAZA_WERSJA) { $db->exec('BEGIN IMMEDIATE'); zalozTabele($db, false); $db->exec('COMMIT'); }
    if (mysql()) { try { $w = (int)$db->query("SELECT wartosc FROM ustawienia WHERE klucz = 'baza_wersja'")->fetchColumn(); } catch (PDOException) { $w = 0; } if ($w < BAZA_WERSJA) zalozTabele($db, true); }
    return $db;
}
// Całość albo nic; w tym czasie nikt inny nie zmieni tych samych danych
function razem(callable $f): mixed {
    $db = baza(); $db->exec(mysql() ? 'START TRANSACTION' : 'BEGIN IMMEDIATE');
    try { $w = $f(); $db->exec('COMMIT'); return $w; } catch (Throwable $e) { try { $db->exec('ROLLBACK'); } catch (Throwable) { /* już wycofane */ } throw $e; }
}

function pytaj(string $sql, array $p = []): PDOStatement { $q = baza()->prepare($sql); foreach (array_values($p) as $i => $v) $q->bindValue($i + 1, is_float($v) ? json_encode($v) : $v, is_int($v) ? PDO::PARAM_INT : ($v === null ? PDO::PARAM_NULL : PDO::PARAM_STR)); $q->execute(); return $q; }
function wiersz(string $sql, array $p = []): ?array { return pytaj($sql, $p)->fetch() ?: null; }
function wartosc(string $sql, array $p = []): mixed { return pytaj($sql, $p)->fetchColumn(); }

final class Blad extends RuntimeException {}
function blad(string $tekst, int $kod = 400): never { throw new Blad($tekst, $kod); }
function odpowiedz(array $d, int $kod = 200): never {
    http_response_code($kod); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit;
}

// Zapytania zmieniające dane muszą mieć nagłówek X-Splawik, którego obca strona nie wyśle bez zgody serwera.
function wejscie(): array {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || ($_SERVER['HTTP_X_SPLAWIK'] ?? '') !== '1') blad('Nieprawidłowe zapytanie.', 405);
    $s = file_get_contents('php://input', false, null, 0, ZAPIS_MAX + 20000);
    $d = json_decode($s === false ? '' : $s, true, 64);
    if (!is_array($d)) blad('Nieprawidłowe dane.');
    return $d;
}
function obsluz(callable $f): never {
    try { odpowiedz($f(wejscie()) + ['ok' => true]); }
    catch (Blad $e) { odpowiedz(['ok' => false, 'blad' => $e->getMessage()], $e->getCode()); }
    catch (Throwable $e) { error_log((string)$e); odpowiedz(['ok' => false, 'blad' => 'Błąd serwera. Spróbuj jeszcze raz.'], 500); }
}

function tekst(mixed $v, int $max): string {
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
    return mb_substr(trim(preg_replace('/[\p{C}\s]+/u', ' ', $v) ?? ''), 0, $max);
}
function liczba(mixed $v, float $min, float $max, float $dom): float { return is_int($v) || is_float($v) || (is_string($v) && is_numeric($v)) ? max($min, min($max, (float)$v)) : $dom; }

function ustaw(string $k, mixed $v): void { pytaj('REPLACE INTO ustawienia (klucz, wartosc) VALUES (?, ?)', [$k, json_encode($v, JSON_UNESCAPED_UNICODE)]); }
function ustawienie(string $k, mixed $dom = null): mixed { $v = wartosc('SELECT wartosc FROM ustawienia WHERE klucz = ?', [$k]); return $v === false ? $dom : json_decode($v, true); }
function dziennik(string $opis): void { pytaj('INSERT INTO dziennik (czas, opis) VALUES (?, ?)', [time(), $opis]); }

// Hamulec na zgadywanie haseł
function hamulec(string $klucz, int $ile, int $sekundy): void {
    pytaj('DELETE FROM proby WHERE czas < ?', [time() - 3600]);
    if ((int)wartosc('SELECT COUNT(*) FROM proby WHERE klucz = ? AND czas > ?', [$klucz, time() - $sekundy]) >= $ile) blad('Za dużo prób. Odczekaj kilka minut.', 429);
}
function proba(string $klucz): void { pytaj('INSERT INTO proby VALUES (?, ?)', [$klucz, time()]); }
function ip(): string { $i = (string)($_SERVER['REMOTE_ADDR'] ?? '?'); return stripos($i, '::ffff:') === 0 && str_contains($i, '.') ? substr($i, 7) : $i; }
// Ban IPv6 obejmuje całą sieć /64, bo jeden komputer łatwo zmienia w niej adresy
function kluczIp(string $ip): string { $b = @inet_pton($ip); return $b === false ? '' : (strlen($b) === 16 ? inet_ntop(substr($b, 0, 8) . str_repeat("\0", 8)) . '/64' : inet_ntop($b)); }
function zbanowaneIp(string $ip): bool { $k = kluczIp($ip); return $k !== '' && (bool)wartosc('SELECT 1 FROM bany_ip WHERE ip = ?', [$k]); }
// Zapamiętuje każdy adres, z którego gracz wchodził; godzinę odświeża najwyżej raz na minutę
function zapiszAdres(int $gracz): void {
    $ip = ip(); $t = time(); $o = wartosc('SELECT ostatni FROM adresy WHERE gracz = ? AND ip = ?', [$gracz, $ip]);
    if ($o === false) { try { pytaj('INSERT INTO adresy (gracz, ip, pierwszy, ostatni) VALUES (?, ?, ?, ?)', [$gracz, $ip, $t, $t]); } catch (PDOException $e) { if ($e->getCode() !== '23000') throw $e; } }
    elseif ($t - $o >= 60) pytaj('UPDATE adresy SET ostatni = ? WHERE gracz = ? AND ip = ?', [$t, $gracz, $ip]);
}

function ciastko(string $nazwa, string $v, int $do): void {
    setcookie($nazwa, $v, ['expires' => $do, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
}
function nowaSesja(string $nazwa, ?int $gracz, bool $admin, int $sekundy): void {
    $t = bin2hex(random_bytes(32)); pytaj('DELETE FROM sesje WHERE wygasa < ?', [time()]);
    pytaj('INSERT INTO sesje VALUES (?, ?, ?, ?)', [hash('sha256', $t), $gracz, (int)$admin, time() + $sekundy]); ciastko($nazwa, $t, time() + $sekundy);
}
function sesja(string $nazwa): ?array { $t = $_COOKIE[$nazwa] ?? ''; return is_string($t) && $t !== '' ? wiersz('SELECT * FROM sesje WHERE skrot = ? AND wygasa > ?', [hash('sha256', $t), time()]) : null; }
function koniecSesji(string $nazwa): void { $s = sesja($nazwa); if ($s) pytaj('DELETE FROM sesje WHERE skrot = ?', [$s['skrot']]); ciastko($nazwa, '', 1); }
