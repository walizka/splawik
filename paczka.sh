#!/usr/bin/env bash
# Składa całą grę w jeden plik paczka/install.php do wrzucenia na hosting.
cd "$(dirname "$0")" || exit 1
node serwer/eksport.js || exit 1
mkdir -p paczka
php -r '
$l = array_merge(["index.html", "style.css", "api.php", "admin.php", "router.php", "start.sh", ".htaccess", "serwer/.htaccess", "serwer/baza.php", "serwer/kontrola.php", "serwer/gra.json"], glob("*.js"));
$p = []; foreach ($l as $n) { $t = file_get_contents($n); if ($t === false) exit(1); $p[$n] = $t; }
$b = base64_encode(gzencode(json_encode($p, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 9));
file_put_contents("paczka/install.php", str_replace("%%PLIKI%%", $b, file_get_contents("serwer/instalator.php")));
echo "Gotowe: paczka/install.php (", count($p), " plików, ", round(filesize("paczka/install.php") / 1024), " KB)\n";'
