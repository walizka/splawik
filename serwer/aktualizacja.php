<?php
// Aktualizacja z panelu admina: pobiera najnowszą wersję z GitHuba (gałąź main) i podmienia pliki gry.
// Nigdy nie rusza serwer/config.php ani serwer/dane, czyli kont, postępu i danych bazy.
declare(strict_types=1);

const AKTUALIZACJA_WERSJA = 2; // admin.php pobiera ten plik od nowa, gdy numer jest starszy
const PACZKA_URL = 'https://codeload.github.com/walizka/splawik/tar.gz/refs/heads/main';
function plikGry(string $n): bool { return (bool)preg_match('~^(index\.html|style\.css|api\.php|admin\.php|router\.php|start\.sh|\.htaccess|[a-z0-9]+\.js|serwer/(\.htaccess|gra\.json|[a-z0-9]+\.php))$~', $n) && $n !== 'serwer/config.php'; }
function pobierz(string $url): string {
    $max = 20000000;
    if (function_exists('curl_init')) {
        $c = curl_init($url); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_TIMEOUT => 40, CURLOPT_USERAGENT => 'gra-aktualizacja', CURLOPT_NOPROGRESS => false, CURLOPT_PROGRESSFUNCTION => fn($c, $a, $ile) => $ile > $max ? 1 : 0]);
        $t = curl_exec($c); $kod = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE); $powod = curl_error($c);
    } elseif (ini_get('allow_url_fopen') && extension_loaded('openssl')) {
        $t = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 40, 'user_agent' => 'gra-aktualizacja', 'ignore_errors' => true]]), 0, $max); $kod = preg_match('~ (\d{3})~', $http_response_header[0] ?? '', $m) ? (int)$m[1] : 0;
    } else blad('Ten hosting nie pozwala PHP pobierać plików z internetu (brak curl).', 500);
    if ($kod === 404) blad('Nie widzę repo na GitHubie. Aktualizacja działa tylko, gdy repo jest publiczne.', 502);
    if ($kod !== 200 || !is_string($t) || $t === '') blad('Nie udało się pobrać nowej wersji z GitHuba (' . (($powod ?? '') ?: "kod $kod") . ').', 502);
    return $t;
}
// Czyta archiwum tar i zostawia tylko pliki gry
function rozpakuj(string $gz): array {
    $t = @gzdecode($gz, 60000000); if ($t === false) blad('Pobrany plik jest uszkodzony. Spróbuj jeszcze raz.', 502); $w = [];
    for ($i = 0, $n = strlen($t); $i + 512 <= $n;) {
        $g = substr($t, $i, 512); $nazwa = rtrim(substr($g, 0, 100), "\0"); if ($nazwa === '') break; $ile = (int)octdec(trim(substr($g, 124, 12), "\0 ")); $typ = $g[156]; $i += 512;
        $k = strpos($nazwa, '/'); $nazwa = $k === false ? '' : substr($nazwa, $k + 1); if (($typ === '0' || $typ === "\0") && plikGry($nazwa)) $w[$nazwa] = substr($t, $i, $ile); $i += (int)(ceil($ile / 512) * 512);
    }
    return $w;
}
// Zatrzymuje aktualizację, gdy czegoś brakuje albo nowy plik PHP ma błąd
function sprawdzPliki(array $p): void {
    foreach (['index.html', 'style.css', 'gra.js', 'siec.js', 'panel.js', 'api.php', 'admin.php', 'serwer/baza.php', 'serwer/kontrola.php', 'serwer/gra.json', 'serwer/aktualizacja.php'] as $n) if (strlen($p[$n] ?? '') < 50) blad("W nowej wersji brakuje pliku $n. Nic nie zmieniono.", 502);
    if (json_decode($p['serwer/gra.json']) === null) blad('Nowa wersja ma uszkodzony plik gra.json. Nic nie zmieniono.', 502);
    if (defined('TOKEN_PARSE')) foreach ($p as $n => $t) if (str_ends_with($n, '.php')) try { token_get_all($t, TOKEN_PARSE); } catch (ParseError) { blad("Nowa wersja ma błąd w pliku $n. Nic nie zmieniono.", 502); }
}
function rozniceWersji(array $p, string $gdzie): array { return array_keys(array_filter($p, fn($t, $n) => !is_file("$gdzie/$n") || file_get_contents("$gdzie/$n") !== $t, ARRAY_FILTER_USE_BOTH)); }
// Najpierw zapisuje wszystko obok, potem podmienia. Gdy coś się nie uda, wraca do starych plików.
function podmien(array $p, array $nazwy, string $gdzie): void {
    $stare = []; $tmp = [];
    try {
        foreach ($nazwy as $n) { $c = "$gdzie/$n"; if (!is_dir(dirname($c))) mkdir(dirname($c), 0755, true); if (@file_put_contents("$c.nowy", $p[$n]) !== strlen($p[$n])) throw new RuntimeException($n); $tmp[$n] = "$c.nowy"; }
        foreach ($nazwy as $n) { $c = "$gdzie/$n"; $stare[$n] = is_file($c) ? file_get_contents($c) : null; $prawa = is_file($c) ? fileperms($c) & 0777 : 0644; if (!@rename("$c.nowy", $c)) throw new RuntimeException($n); unset($tmp[$n]); if (function_exists('chmod')) @chmod($c, $prawa); if (function_exists('opcache_invalidate')) @opcache_invalidate($c, true); }
    } catch (Throwable $e) {
        foreach ($tmp as $x) @unlink($x); foreach ($stare as $n => $t) if ($t !== null) { file_put_contents("$gdzie/$n", $t); if (function_exists('opcache_invalidate')) @opcache_invalidate("$gdzie/$n", true); }
        blad('Nie mogę zapisać pliku ' . $e->getMessage() . '. Sprawdź uprawnienia folderu. Przywróciłem starą wersję.', 500);
    }
}
function aktualizuj(bool $tylkoSprawdz): array {
    $gdzie = dirname(__DIR__); if (function_exists('set_time_limit')) @set_time_limit(90); $p = rozpakuj(pobierz(PACZKA_URL)); sprawdzPliki($p); $r = rozniceWersji($p, $gdzie);
    if (!$r) return ['ile' => 0, 'info' => 'Masz już najnowszą wersję.']; if ($tylkoSprawdz) return ['ile' => count($r), 'info' => 'Jest nowa wersja. Zmienione pliki: ' . count($r) . '.'];
    if (file_exists("$gdzie/.git")) blad('To jest folder projektu z gitem, więc przycisk go nie nadpisze. Wpisz w nim: git pull', 409);
    podmien($p, $r, $gdzie); dziennik('Aktualizacja gry, zmienione pliki: ' . count($r)); return ['ile' => count($r), 'gotowe' => true, 'info' => 'Gotowe, masz najnowszą wersję. Zmienione pliki: ' . count($r) . '.'];
}
