#!/usr/bin/env bash
# Składa całą grę w jeden plik install.php do wrzucenia na hosting.
cd "$(dirname "$0")" || exit 1
node serwer/eksport.js || exit 1
# Każdy plik dostaje w adresie skrót treści, więc przeglądarka nigdy nie miesza starych plików z nowymi
python3 - <<'KONIEC' || exit 1
import re, hashlib
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'((?:src|href)=")([a-z0-9]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"', lambda m: f'{m[1]}{m[2]}?v={hashlib.sha256(open(m[2], "rb").read()).hexdigest()[:8]}"', s)
open('index.html', 'w', encoding='utf-8').write(s)
KONIEC
php -r '
$l = array_merge(["index.html", "style.css", "api.php", "admin.php", "router.php", "start.sh", ".htaccess", "serwer/.htaccess", "serwer/baza.php", "serwer/kontrola.php", "serwer/swiat.php", "serwer/handel.php", "serwer/rynek.php", "serwer/aktualizacja.php", "serwer/gra.json"], glob("*.js"));
$p = []; foreach ($l as $n) { $t = file_get_contents($n); if ($t === false) exit(1); $p[$n] = $t; }
$b = base64_encode(gzencode(json_encode($p, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 9));
file_put_contents("install.php", str_replace("%%PLIKI%%", $b, file_get_contents("serwer/instalator.szablon.php")));
echo "Gotowe: install.php (", count($p), " plików, ", round(filesize("install.php") / 1024), " KB)\n";'
