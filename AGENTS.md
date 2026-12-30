# Spławik: kontekst dla agentów (Codex, Claude i inni)

Przeglądarkowa gra wędkarska 2D po polsku: HTML, CSS i czysty JavaScript na jednym canvasie, bez bibliotek i bez budowania. Bohaterem jest wydra.

## Zasady projektu
- Inspiracją jest gatunek gier wędkarskich (m.in. Fisch z Robloxa), ale Spławik ma własne nazwy, postacie, grafikę, mapę i muzykę. Pomysły na mechanikę można brać, nazw i grafiki nie kopiujemy.
- Teksty w grze i odpowiedzi dla właściciela: po polsku, krótko i prosto.
- Właściciel woli widowiskowe pasywy z efektami niż suche bonusy do statystyk, chce szybkich zmian i krótkich raportów.
- Lepsza ryba osłabia Spokój wędki, nigdy Kontroli (szerokości pola).
- Własne mutacje mają tylko dobre wędki.
- Mocne pasywy (pokazy, duże Turbo) tylko na drogich wędkach (od ok. 400 tys.) albo z trudnych wypraw i bestii, nigdy na tanich.
- Szczęście pokazujemy wszędzie w jednej skali: 0.12 w kodzie to „+12” na ekranie (`szczN`).

## Pliki, w kolejności ładowania
`dane.js`, `dane2.js`, `dane3.js`, `rysunki.js`, `dane4.js`, `dane5.js`, `dane6.js`, `dane7.js`, `pokazy.js`, `wyglad.js`, `dane8.js`, `dane9.js`, `gra.js`.
- `dane*.js`: tabele (WEDKI, RYBY, STREFY, WYSPY, MUTACJE, PASYWY, WYPRAWY, FABULA, BESTIE, WLADCY...). Nowe rzeczy dopisuj na końcu.
- `pokazy.js`: `POKAZY` (działanie) i `RYSUJ_POKAZ` (rysunek) pasywów z efektami. Silnik jest w `gra.js`: `odpal`, `trafienie`, `pokazy`, `rysujPokazy`.
- `wyglad.js`: `WYGLADY[numer wędki] = [trzon, ozdoba, rozmiar, poziom]`. Każda nowa wędka potrzebuje wpisu.
- `rysunki.js`: postacie, ryby, budynki, łodzie. Późniejsze pliki rozszerzają te funkcje przez podmianę.
- `gra.js`: zapis, dźwięk, łowienie, świat, obraz, panele i akcje.

## Zapis gry
- localStorage, klucz `splawik-zapis-1`. Numery wędek, łodzi, łowisk i identyfikatory są w zapisach graczy: nie zmieniaj ich kolejności i nie usuwaj.
- Nowe pole dodaj i w `nowy()`, i w `oczysc()`. `oczysc` nie ufa danym i musi wczytać stare zapisy.

## Uruchamianie i testy
- `python3 -m http.server 8347`, potem http://localhost:8347. Do testów używaj http://127.0.0.1:8347, żeby nie ruszać zapisu właściciela.
- Składnia: `for f in *.js; do node --check $f; done`
- W konsoli jest `SPLAWIK`: `S` (zapis), `R` (stan łowienia), `krok(dt)`, `wcisnij()`, `pusc()`, `otworz(panel)`, `zacznijWyd(id)`, `zacznijLowy(id, strefa)`, `odpal(pokaz, moc)`, `wladca(odstęp)`, `ustaw(pogoda)`, `rysuj()`.
- Trudność sprawdzaj botem z opóźnieniem ok. 300 ms, bo bot bez opóźnienia wygrywa wszystko.

## Git
- Commity z konta właściciela, bez dopisków o współautorstwie AI.
- Pracuj na gałęzi. Do `main` łącz tylko wtedy, gdy właściciel o to poprosi.

## Stan
- Gotowe: 150 wędek, 146 ryb, 19 łowisk (10 tajnych), 45 mutacji, 19 władców, 6 bestii, 18 kompanów, 22 stroje, 20 łodzi, 16 dań, 13 wydarzeń, perki do 5, 10 i 15 (wyprawy `perk10` i `perk15`).
- Do sprawdzenia: prawdziwy telefon, dźwięk na słuch, tempo zarabiania przy zwykłej grze.
