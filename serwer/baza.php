<?php
// Baza (SQLite), sesje i wspólne funkcje serwera Spławika.
declare(strict_types=1);
ini_set('display_errors', '0');

const ONLINE_S = 8;            // po tylu sekundach ciszy gracz znika z mapy
const ZAPIS_MAX = 1500000;     // największy zapis gry w bajtach
const TYPY_PREZENTOW = ['kasa', 'xp', 'poziom', 'perki', 'wedka', 'ryba', 'nastepna', 'kompan', 'stroj', 'lodz', 'przyneta', 'mapa', 'runa', 'ulepszenie', 'perk', 'relikt', 'puchar', 'danie', 'nurkowanie', 'akwarium', 'wyprawa', 'fala', 'komplet'];
const TYPY_EVENTOW = ['wydarzenie', 'mutacja', 'mnoznik', 'pogoda', 'lowy'];

function baza(): PDO {
    static $db = null;
    if ($db) return $db;
    $plik = getenv('SPLAWIK_DB') ?: __DIR__ . '/dane/splawik.sqlite';
    if (!is_dir(dirname($plik))) mkdir(dirname($plik), 0700, true);
    $db = new PDO('sqlite:' . $plik, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5]);
    $db->exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON;');
    if ((int)$db->query('PRAGMA user_version')->fetchColumn() < 1) {
        $db->exec('BEGIN IMMEDIATE');
        $db->exec("
          CREATE TABLE IF NOT EXISTS gracze (id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT NOT NULL, klucz TEXT NOT NULL UNIQUE, haslo TEXT NOT NULL,
            zapis TEXT, poziom INTEGER NOT NULL DEFAULT 1, kasa REAL NOT NULL DEFAULT 0, karta TEXT, ban INTEGER NOT NULL DEFAULT 0, pisze INTEGER NOT NULL DEFAULT 0,
            stan TEXT, widziany REAL NOT NULL DEFAULT 0, utworzony INTEGER NOT NULL);
          CREATE INDEX IF NOT EXISTS gracze_widziany ON gracze(widziany);
          CREATE TABLE IF NOT EXISTS sesje (skrot TEXT PRIMARY KEY, gracz INTEGER REFERENCES gracze(id) ON DELETE CASCADE, admin INTEGER NOT NULL DEFAULT 0, wygasa INTEGER NOT NULL);
          CREATE TABLE IF NOT EXISTS prezenty (id INTEGER PRIMARY KEY AUTOINCREMENT, gracz INTEGER NOT NULL REFERENCES gracze(id) ON DELETE CASCADE, typ TEXT NOT NULL, dane TEXT NOT NULL, czas INTEGER NOT NULL);
          CREATE INDEX IF NOT EXISTS prezenty_gracz ON prezenty(gracz);
          CREATE TABLE IF NOT EXISTS eventy (id INTEGER PRIMARY KEY AUTOINCREMENT, typ TEXT NOT NULL, dane TEXT NOT NULL, koniec REAL NOT NULL);
          CREATE TABLE IF NOT EXISTS wiadomosci (id INTEGER PRIMARY KEY AUTOINCREMENT, gracz INTEGER, do_kogo INTEGER, nadawca TEXT NOT NULL, tekst TEXT NOT NULL, sekundy INTEGER NOT NULL, czas REAL NOT NULL);
          CREATE TABLE IF NOT EXISTS ustawienia (klucz TEXT PRIMARY KEY, wartosc TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS proby (klucz TEXT NOT NULL, czas INTEGER NOT NULL);
          CREATE INDEX IF NOT EXISTS proby_klucz ON proby(klucz, czas);
          CREATE TABLE IF NOT EXISTS dziennik (id INTEGER PRIMARY KEY AUTOINCREMENT, czas INTEGER NOT NULL, opis TEXT NOT NULL);
          PRAGMA user_version=1;");
        $db->exec('COMMIT');
    }
    return $db;
}

function pytaj(string $sql, array $p = []): PDOStatement { $q = baza()->prepare($sql); $q->execute($p); return $q; }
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

function ustaw(string $k, mixed $v): void { pytaj('INSERT INTO ustawienia VALUES (?, ?) ON CONFLICT(klucz) DO UPDATE SET wartosc = excluded.wartosc', [$k, json_encode($v, JSON_UNESCAPED_UNICODE)]); }
function ustawienie(string $k, mixed $dom = null): mixed { $v = wartosc('SELECT wartosc FROM ustawienia WHERE klucz = ?', [$k]); return $v === false ? $dom : json_decode($v, true); }
function dziennik(string $opis): void { pytaj('INSERT INTO dziennik (czas, opis) VALUES (?, ?)', [time(), $opis]); }

// Hamulec na zgadywanie haseł
function hamulec(string $klucz, int $ile, int $sekundy): void {
    pytaj('DELETE FROM proby WHERE czas < ?', [time() - 3600]);
    if ((int)wartosc('SELECT COUNT(*) FROM proby WHERE klucz = ? AND czas > ?', [$klucz, time() - $sekundy]) >= $ile) blad('Za dużo prób. Odczekaj kilka minut.', 429);
}
function proba(string $klucz): void { pytaj('INSERT INTO proby VALUES (?, ?)', [$klucz, time()]); }
function ip(): string { return (string)($_SERVER['REMOTE_ADDR'] ?? '?'); }

function ciastko(string $nazwa, string $v, int $do): void {
    setcookie($nazwa, $v, ['expires' => $do, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
}
function nowaSesja(string $nazwa, ?int $gracz, bool $admin, int $sekundy): void {
    $t = bin2hex(random_bytes(32)); pytaj('DELETE FROM sesje WHERE wygasa < ?', [time()]);
    pytaj('INSERT INTO sesje VALUES (?, ?, ?, ?)', [hash('sha256', $t), $gracz, (int)$admin, time() + $sekundy]); ciastko($nazwa, $t, time() + $sekundy);
}
function sesja(string $nazwa): ?array { $t = $_COOKIE[$nazwa] ?? ''; return is_string($t) && $t !== '' ? wiersz('SELECT * FROM sesje WHERE skrot = ? AND wygasa > ?', [hash('sha256', $t), time()]) : null; }
function koniecSesji(string $nazwa): void { $s = sesja($nazwa); if ($s) pytaj('DELETE FROM sesje WHERE skrot = ?', [$s['skrot']]); ciastko($nazwa, '', 1); }
