#!/usr/bin/env bash
# ./start.sh       gra tylko na tym komputerze
# ./start.sh siec  gra też dla osób w tej samej sieci Wi-Fi
cd "$(dirname "$0")" || exit 1
adres=127.0.0.1; [ "$1" = siec ] && adres=0.0.0.0
command -v php >/dev/null || { echo "Brakuje PHP. Wpisz: sudo pacman -S --needed php php-sqlite"; exit 1; }
# Bez pamięci podręcznej kodu, żeby zmiany w plikach działały od razu
opcje=(-d opcache.enable=0 -d opcache.enable_cli=0); php -m | grep -qi '^pdo_sqlite$' || opcje+=(-d extension=pdo_sqlite)
php "${opcje[@]}" -r 'exit(extension_loaded("pdo_sqlite") && extension_loaded("mbstring") ? 0 : 1);' || { echo "Brakuje obsługi SQLite. Wpisz: sudo pacman -S --needed php-sqlite"; exit 1; }
echo "Gra:         http://localhost:${PORT:-8347}"
echo "Panel admina: http://localhost:${PORT:-8347}/admin.php"
[ "$1" = siec ] && echo "Dla innych:  http://$(ip route get 1.1.1.1 2>/dev/null | grep -oP 'src \K\S+'):${PORT:-8347}"
PHP_CLI_SERVER_WORKERS=6 exec php "${opcje[@]}" -S "$adres:${PORT:-8347}" router.php
