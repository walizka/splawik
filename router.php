<?php
// Dla wbudowanego serwera PHP: podaje tylko pliki gry, nigdy bazy, .git ani kodu z folderu serwer/.
$s = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if ($s === '/' || $s === '') $s = '/index.html';
if ($s === '/api.php' || $s === '/admin.php') { require __DIR__ . $s; return true; }
if (preg_match('~^/[a-z0-9]+\.(js|css|html)$~', $s, $m) && is_file(__DIR__ . $s)) {
    header('Content-Type: ' . ['js' => 'text/javascript', 'css' => 'text/css', 'html' => 'text/html'][$m[1]] . '; charset=utf-8');
    header('Cache-Control: no-cache'); readfile(__DIR__ . $s); return true;
}
http_response_code(404); echo 'Nie ma takiej strony.'; return true;
