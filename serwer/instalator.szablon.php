<?php
// Instalator Spławika. Wrzuć ten plik na hosting, otwórz install.php w przeglądarce i wypełnij formularz.
// Rozpakowuje grę, zakłada bazę, ustawia hasło admina i usuwa sam siebie.
declare(strict_types=1);
ini_set('display_errors', '0');
const PLIKI = '%%PLIKI%%';
$tu = __DIR__; $bledy = []; $gotowe = false; $usuniety = false; $nadpisac = []; $nowsza = false;
$e = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$jest = is_file("$tu/serwer/config.php") || is_file("$tu/serwer/dane/splawik.sqlite");
if (strlen(PLIKI) < 100) $bledy[] = 'To jest pusty szablon, bez gry w środku. Użyj pliku install.php z głównego folderu repo.';
if (PHP_VERSION_ID < 80100) $bledy[] = 'Potrzebny jest PHP 8.1 albo nowszy. Tutaj działa ' . PHP_VERSION . '.';
foreach (['mbstring', 'pdo', 'zlib'] as $r) if (!extension_loaded($r)) $bledy[] = "Hosting nie ma włączonego rozszerzenia PHP: $r.";
if ($jest && !$bledy && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && is_file("$tu/serwer/baza.php")) {
    // Aktualizacja: podmienia pliki gry, a config.php i konta zostają
    try {
        $od = $_SERVER['HTTP_ORIGIN'] ?? ''; if ($od !== '' && preg_replace('~^https?://~', '', $od) !== ($_SERVER['HTTP_HOST'] ?? '')) throw new DomainException('Formularz przyszedł z innej strony.');
        require "$tu/serwer/baza.php"; ini_set('display_errors', '0'); hamulec('admin:' . ip(), 6, 900); $h = ustawienie('admin_haslo');
        if (!$h || !password_verify(is_string($_POST['admin'] ?? null) ? $_POST['admin'] : '', $h)) { proba('admin:' . ip()); throw new DomainException('Złe hasło admina.'); }
        $pliki = json_decode((string)gzdecode((string)base64_decode(PLIKI)), true); if (!is_array($pliki)) throw new DomainException('Plik instalatora wgrał się niecały. Wgraj go jeszcze raz.');
        foreach ($pliki as $n => $t) { if (!is_dir(dirname("$tu/$n"))) mkdir(dirname("$tu/$n"), 0755, true); if (@file_put_contents("$tu/$n", $t) === false) throw new DomainException("Nie mogę zapisać pliku $n. Sprawdź uprawnienia folderu."); if (function_exists('opcache_invalidate')) @opcache_invalidate("$tu/$n", true); }
        dziennik('Aktualizacja gry z pliku install.php'); $gotowe = $nowsza = true; $usuniety = @unlink(__FILE__);
    } catch (DomainException | Blad $x) { $bledy[] = $x->getMessage(); } catch (Throwable $x) { error_log((string)$x); $bledy[] = 'Aktualizacja się nie udała. Sprawdź, czy baza działa.'; }
}
$my = extension_loaded('pdo_mysql'); $lite = extension_loaded('pdo_sqlite'); if (!$my && !$lite) $bledy[] = 'Hosting nie obsługuje ani MySQL, ani SQLite (pdo_mysql, pdo_sqlite).';
if (!is_writable($tu)) $bledy[] = 'PHP nie może zapisywać w tym folderze. Zmień uprawnienia folderu i odśwież stronę.';
$P = fn(string $k, string $d = '') => is_string($_POST[$k] ?? null) ? trim($_POST[$k]) : $d; $typ = $P('typ', $my ? 'mysql' : 'sqlite');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && !$jest && !$bledy) {
    // Formularz przyjmujemy tylko z tej samej strony
    $od = $_SERVER['HTTP_ORIGIN'] ?? ''; if ($od !== '' && preg_replace('~^https?://~', '', $od) !== ($_SERVER['HTTP_HOST'] ?? '')) $bledy[] = 'Formularz przyszedł z innej strony.';
    $adm = is_string($_POST['admin'] ?? null) ? $_POST['admin'] : ''; if (strlen($adm) < 8 || strlen($adm) > 72) $bledy[] = 'Hasło admina musi mieć od 8 do 72 znaków.';
    $c = ['typ' => 'sqlite'];
    if ($typ === 'mysql') {
        $host = $P('host', 'localhost'); $port = 3306; if (preg_match('/^(.+):(\d+)$/', $host, $m)) { $host = $m[1]; $port = (int)$m[2]; }
        $c = ['typ' => 'mysql', 'host' => $host, 'port' => $port, 'baza' => $P('baza'), 'uzytkownik' => $P('uzytkownik'), 'haslo' => is_string($_POST['haslo'] ?? null) ? $_POST['haslo'] : ''];
        if (!$my) $bledy[] = 'Ten hosting nie obsługuje MySQL w PHP (pdo_mysql).'; if (!preg_match('/^[A-Za-z0-9_-]{1,64}$/', $c['baza'])) $bledy[] = 'Nazwa bazy może mieć tylko litery bez ogonków, cyfry, _ i -.'; if (!preg_match('/^[A-Za-z0-9._-]{1,200}$/', $host)) $bledy[] = 'Nieprawidłowy adres serwera bazy.'; if ($c['uzytkownik'] === '') $bledy[] = 'Wpisz użytkownika bazy.';
    } elseif (!$lite) $bledy[] = 'Ten hosting nie obsługuje SQLite.';
    $pliki = json_decode((string)gzdecode((string)base64_decode(PLIKI)), true); if (!is_array($pliki)) $bledy[] = 'Plik instalatora wgrał się niecały (ma ' . round(filesize(__FILE__) / 1024) . ' KB, a powinien mieć ponad 200). Wgraj go jeszcze raz.';
    if (!$bledy && $c['typ'] === 'mysql') try {
        $o = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]; $dsn = "mysql:host={$c['host']};port={$c['port']};charset=utf8mb4";
        try { new PDO($dsn . ";dbname={$c['baza']}", $c['uzytkownik'], $c['haslo'], $o); }
        catch (PDOException $x) { if ((int)($x->errorInfo[1] ?? $x->getCode()) !== 1049) throw $x; (new PDO($dsn, $c['uzytkownik'], $c['haslo'], $o))->exec("CREATE DATABASE `{$c['baza']}` CHARACTER SET utf8mb4"); }
    } catch (PDOException $x) {
        $nr = (int)($x->errorInfo[1] ?? $x->getCode()); $bledy[] = match (true) { $nr === 1045 => 'Baza odrzuciła użytkownika albo hasło.', $nr === 1044 => 'Ten użytkownik nie ma dostępu do tej bazy. Załóż ją w panelu hostingu i wpisz jej nazwę.', in_array($nr, [2002, 2003, 2005], true) => 'Nie mogę połączyć się z serwerem bazy. Sprawdź adres.', default => "Baza zgłosiła błąd nr $nr." };
    }
    if (!$bledy) { foreach ($pliki as $n => $t) if (is_file("$tu/$n") && file_get_contents("$tu/$n") !== $t) $nadpisac[] = $n; if ($nadpisac && $P('nadpisz') !== 'tak') $bledy[] = 'W tym folderze są już inne pliki o tych nazwach: ' . implode(', ', $nadpisac) . '. Zaznacz zgodę na dole, żeby je zastąpić, albo wrzuć instalator do pustego folderu.'; }
    if (!$bledy) try {
        foreach ($pliki as $n => $t) { $d = dirname("$tu/$n"); if (!is_dir($d) && !mkdir($d, 0755, true)) throw new RuntimeException("folder $d"); if (file_put_contents("$tu/$n", $t) === false) throw new RuntimeException("plik $n"); }
        $cfg = "$tu/serwer/config.php"; if (file_put_contents($cfg, "<?php\n// Dane bazy. Nie pokazuj nikomu tego pliku.\nreturn " . var_export($c, true) . ";\n") === false) throw new RuntimeException('plik config.php'); if (function_exists('chmod')) @chmod($cfg, 0600); if (function_exists('opcache_invalidate')) @opcache_invalidate($cfg, true);
        require "$tu/serwer/baza.php"; ini_set('display_errors', '0'); zalozTabele(baza(), mysql()); ustaw('admin_haslo', password_hash($adm, PASSWORD_DEFAULT)); pytaj('DELETE FROM sesje WHERE admin = 1'); dziennik('Zainstalowano grę'); $gotowe = true; $usuniety = @unlink(__FILE__);
    } catch (Throwable $x) { error_log((string)$x); @unlink("$tu/serwer/config.php"); $bledy[] = 'Instalacja się nie udała (' . $x->getMessage() . '). Nic nie szkodzi, popraw dane i spróbuj jeszcze raz.'; }
}
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY');
?><!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Instalacja gry Spławik</title><style>
*{box-sizing:border-box}body{margin:0;background:#114d57;color:#12343b;font:16px/1.5 system-ui,sans-serif;padding:24px 14px}main{max-width:520px;margin:auto;background:#fff1d2;border-radius:16px;padding:24px}h1{margin:0 0 8px;font-size:26px}label{display:block;font-weight:600;margin:14px 0 4px}input:not([type=radio]):not([type=checkbox]){width:100%;padding:11px;border:2px solid #d8a94f;border-radius:10px;font:inherit;background:#fff}.r{display:flex;gap:8px;align-items:center;font-weight:400;margin:6px 0}button{margin-top:20px;width:100%;padding:14px;border:0;border-radius:12px;background:#ff6a4d;color:#2b0d06;font:700 17px system-ui;cursor:pointer}:focus-visible{outline:3px solid #114d57;outline-offset:2px}.zle{background:#ffd9d0;border-radius:10px;padding:10px 14px;margin:12px 0;overflow-wrap:anywhere}small{display:block;color:#4a5f63}a{color:#0b5563;font-weight:600}fieldset{border:0;padding:0;margin:0}body:has(#lite:checked) #mysql{display:none}</style></head><body><main>
<?php if ($gotowe): ?><h1><?= $nowsza ? 'Gra zaktualizowana!' : 'Gotowe, gra działa!' ?></h1><p><a href="index.html">Otwórz grę</a></p><p><a href="admin.php">Otwórz panel admina</a> i zaloguj się hasłem admina.</p>
<?= $usuniety ? '<p>Plik install.php usunął się sam.</p>' : '<p class="zle">Nie udało się usunąć pliku install.php. Usuń go ręcznie z hostingu.</p>' ?>
<?php elseif ($jest): ?><h1>Gra jest już zainstalowana</h1><p>Możesz ją zaktualizować do wersji z tego pliku. Konta i postęp graczy zostają.</p><?php foreach ($bledy as $b): ?><p class="zle" role="alert"><?= $e($b) ?></p><?php endforeach ?><form method="post"><label for="a">Hasło admina gry</label><input id="a" name="admin" type="password" autocomplete="current-password" required><button>Zaktualizuj</button></form><p><a href="index.html">Otwórz grę</a></p>
<?php else: ?><h1>Instalacja gry Spławik</h1><p>Wpisz dane bazy i wymyśl hasło admina. Reszta zrobi się sama.</p>
<?php foreach ($bledy as $b): ?><p class="zle" role="alert"><?= $e($b) ?></p><?php endforeach ?>
<form method="post" autocomplete="off"><label class="r"><input type="radio" name="typ" value="mysql" <?= $typ === 'mysql' ? 'checked' : '' ?> <?= $my ? '' : 'disabled' ?>> Baza MySQL lub MariaDB</label><label class="r"><input id="lite" type="radio" name="typ" value="sqlite" <?= $typ === 'sqlite' ? 'checked' : '' ?> <?= $lite ? '' : 'disabled' ?>> SQLite: baza w pliku, bez hasła</label>
<fieldset id="mysql"><label for="b">Nazwa bazy</label><input id="b" name="baza" value="<?= $e($P('baza')) ?>"><label for="u">Użytkownik bazy</label><input id="u" name="uzytkownik" value="<?= $e($P('uzytkownik')) ?>"><label for="h">Hasło bazy</label><input id="h" name="haslo" type="password" autocomplete="new-password"><label for="s">Adres serwera bazy</label><input id="s" name="host" value="<?= $e($P('host', 'localhost')) ?>"><small>Zwykle localhost. Jeśli hosting podaje inny, wpisz go tutaj.</small></fieldset>
<label for="a">Hasło admina gry</label><input id="a" name="admin" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><small>Co najmniej 8 znaków. Wejdziesz nim do panelu admina.</small>
<?php if ($nadpisac): ?><label class="r"><input type="checkbox" name="nadpisz" value="tak"> Zastąp te pliki plikami gry</label><?php endif ?><button>Zainstaluj</button></form><?php endif ?></main></body></html>
