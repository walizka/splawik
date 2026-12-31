# Spławik

Oryginalna gra wędkarska 2D w HTML, CSS i JavaScripcie, bez bibliotek.
Uruchomienie: otwórz `index.html` w przeglądarce.

- `dane.js`, `dane2.js`: ryby, wędki, wyspy, mutacje, fabuła
- `dane3.js`: wyprawy i tajne miejsca
- `dane4.js`: władcy łowisk i kompani
- `dane5.js`: style walki ryb, talenty i stroje
- `dane6.js`: nurkowanie, relikty i turnieje
- `dane7.js`: kuchnia, wydarzenia i Nowa Fala
- `pokazy.js`: pasywy wędek z efektami
- `wyglad.js`: wygląd każdej wędki
- `dane8.js`: wędki, własne mutacje, perki i Wielkie Łowy
- `dane9.js`: nowe mapy, ryby, kompani, stroje, łodzie i wydarzenia
- `jezyk.js`: angielski i przełącznik języka
- `dane10.js`: mapy 19–21, bestie, wędki i eventy admina, tytuły
- `dane11.js`: mapy 22–24, dwie bestie, trzy wyprawy, wędki 169–176, nowe pokazy i mutacje
- `dane12.js`: mapy 25–27, dwie bestie, trzy wyprawy, wędki 177–189, Tropy, nowe pokazy i mutacje
- `shadery.js`: shadery WebGL wody i zorzy
- `blask.js`: światło, woda, niebo i klimat map
- `rysunki.js`: rysowanie postaci, ryb i budynków
- `gra.js`: mechanika, obraz i interfejs

## Gra z innymi

1. Zainstaluj PHP z obsługą SQLite, np. `sudo pacman -S --needed php php-sqlite`.
2. Wpisz `./start.sh` i wejdź na http://localhost:8347. Dla osób w tej samej sieci: `./start.sh siec`.
3. Panel admina: http://localhost:8347/admin.php. Hasło ustawiasz przy pierwszym wejściu, tylko na komputerze z serwerem.

Konta i zapisy leżą w `serwer/dane/`. Ten folder nie trafia do Gita, więc rób jego kopię.

## Hosting

1. Pobierz `install.php` z tego repo. W tym jednym pliku jest cała gra.
2. Wrzuć go do pustego folderu na hostingu z PHP 8.1 lub nowszym.
3. Otwórz `install.php` w przeglądarce, wpisz nazwę bazy, użytkownika i hasło oraz wymyśl hasło admina.
4. Instalator zakłada tabele i usuwa się sam.

Zainstalowaną grę zaktualizujesz przyciskiem w panelu admina albo nowym `install.php`.

Po zmianach w grze uruchom `./paczka.sh`, żeby odświeżyć `install.php`.
