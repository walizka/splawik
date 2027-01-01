# Spławik: kontekst dla agentów (Codex, Claude i inni)

Przeglądarkowa gra wędkarska 2D po polsku: HTML, CSS i czysty JavaScript na jednym canvasie, bez bibliotek i bez budowania. Bohaterem jest wydra.

## Zasady projektu
- Inspiracją jest gatunek gier wędkarskich (m.in. Fisch z Robloxa), ale Spławik ma własne nazwy, postacie, grafikę, mapę i muzykę. Pomysły na mechanikę można brać, nazw i grafiki nie kopiujemy.
- Teksty w grze i odpowiedzi dla właściciela: po polsku, krótko i prosto.
- Właściciel woli widowiskowe pasywy z efektami niż suche bonusy do statystyk, chce szybkich zmian i krótkich raportów.
- Lepsza ryba osłabia Spokój wędki, nigdy Kontroli (szerokości pola).
- Bestie i władcy mają być trudni i brać rzadko (w 10% rzutów, w pozostałych biorą obok nich zwykłe ryby; bestiom szczęście podnosi to najwyżej do 15%, `szansaBestii()`): ustawienia są w `BESTIA` i `WLADCA` w `gra.js`. Każda bestia jest warta tyle samo na każdym łowisku (`BESTIA_CENA`, 50 mln), ale w akwarium liczy się najwyżej jako `BESTIA_AKW`. Mutację i olbrzyma bestii losuje serwer w `losBestii()` przy `upoluj()`.
- Ceny: premie do ceny się dodają, nie mnożą (`moc().cena`), a zwykła ryba jest warta najwyżej `RYBA_MAX` ceny władcy swojego łowiska (`wladcaCena()` w `dane13.js`). W akwarium liczy się najwyżej `AKW_MAX` z jednej ryby. To samo liczy `kontrola.php`.
- Eventów może trwać dowolnie dużo naraz (`wydL` w `gra.js`), a bonusy się sumują, także w `kontrola.php`. Pogoda jest zawsze jedna.
- Bestię albo władcę dostaje pierwsza osoba i każdy, kto już wtedy ją holował: początek holu zgłasza `zaczep()`, a `wygrana()` pyta serwer (`upoluj()`, oba w `serwer/swiat.php`). Zgoda czeka w `kontrola.upol`, a u reszty sztuka znika (`zlapane` w odpowiedzi `stan`).
- Królowa Brylantów (133) ma być najlepszą wędką w grze: żadna inna nie może mieć lepszych statystyk.
- Wędkę usuwa się przez `WYCOFANE` w `dane8.js`, nigdy przez skasowanie wpisu. Zwrot robi `wycofaj()` w `serwer/swiat.php`, raz na konto.
- Wędka z polem `do` (ms) jest limitowana: po tym czasie znika ze sklepu, a zakup odrzuca `kontrola.php`. Pierwsza to Zimny Ogień 2027 (koniec `dane13.js`).
- Własne mutacje mają tylko dobre wędki.
- Mocne pasywy (pokazy, duże Turbo) tylko na drogich wędkach (od ok. 400 tys.) albo z trudnych wypraw i bestii, nigdy na tanich.
- Wędki z `admin: true` (`dane10.js`) daje się tylko imiennie z panelu: nie wchodzą do „wszystkich wędek”, sklepu ani handlu. Eventy z `admin: true` w `WYDARZENIA` nie losują się same.
- Tytuły graczy (`TYTULY` w `dane10.js` i `serwer/baza.php`) to ozdoba bez żadnych praw. Leżą w `ustawienia` pod kluczem `tytuly`.
- Szczęście pokazujemy wszędzie w jednej skali: 0.12 w kodzie to „+12” na ekranie (`szczN`).

## Pliki, w kolejności ładowania
`dane.js`, `dane2.js`, `dane3.js`, `rysunki.js`, `dane4.js`, `dane5.js`, `dane6.js`, `dane7.js`, `pokazy.js`, `wyglad.js`, `dane8.js`, `dane9.js`, `dane10.js`, `dane11.js`, `dane12.js`, `dane13.js`, `shadery.js`, `blask.js`, `jezyk.js`, `gra.js`, `siec.js`.
- `dane*.js`: tabele (WEDKI, RYBY, STREFY, WYSPY, MUTACJE, PASYWY, WYPRAWY, FABULA, BESTIE, WLADCY...). Nowe rzeczy dopisuj na końcu.
- `pokazy.js`: `POKAZY` (działanie) i `RYSUJ_POKAZ` (rysunek) pasywów z efektami. Silnik jest w `gra.js`: `odpal`, `trafienie`, `pokazy`, `rysujPokazy`.
- `wyglad.js`: `WYGLADY[numer wędki] = [trzon, ozdoba, rozmiar, poziom]`. Każda nowa wędka potrzebuje wpisu.
- `jezyk.js`: angielski. Gra pisze po polsku, a `tl()` podmienia napis tuż przed pokazaniem (strona i canvas). Każdy nowy tekst dopisz w `EN`; `{}` to miejsce na liczbę albo nazwę. Nicków i czatu nie tłumaczymy, panel admina jest tylko po polsku.
- `shadery.js`: WebGL, światło pod wodą (`woda`), w nurkowaniu (`ton`), zorza i mgła (`mgla`, liczona co czwartą klatkę w `opar`). Gdy WebGL nie działa, `woda()` i `zorza()` dają `null` i `blask.js` rysuje po staremu, więc zawsze zostaw starą ścieżkę.
- Suwak „Ziemniak” w Opcjach (`ziemniak` w `gra.js`, 0-100, pamięta go urządzenie) upraszcza rysunek, ale nigdy nie rusza ostrości (decyzja właściciela): od 15 efekty lekkie, od 45 żadne, a ozdoby znikają przez `jest(próg)`. Shadery wyłącza osobny przycisk (`SHADERY.wlacz`). Czas klatki mierz razem z kartą graficzną (mała kopia ekranu i `getImageData` z niej), bo samo `rysuj()` pokazuje za mało.
- `blask.js`: światło i klimat (kolory wydarzeń w `NASTROJ`: nowe wydarzenie potrzebuje tam wpisu; niebo, chmury, odbicia, poświata, pokaz przy złowieniu), tylko obraz. Każda mapa ma krajobraz w `DAL`/`KRAJ` i drobinki w `KLIMAT`, w kolejności łowisk: nowa mapa potrzebuje obu wpisów. Fajerwerki (`fajerwerki`) strzelają nocą 31 grudnia i 1 stycznia (`sylwester()` w `gra.js`), a odliczanie do północy rysuje `rysujNowyRok`. Cały ekran (`cv`) wolno kopiować tylko przy „pełnych” efektach (`kopie()`), bo to potrafi zatrzymać grę na 0,2 s.
- `rysunki.js`: postacie, ryby, budynki, łodzie. Późniejsze pliki rozszerzają te funkcje przez podmianę.
- `gra.js`: zapis, dźwięk, łowienie, świat, obraz, panele i akcje.

## Serwer (PHP i SQLite)
- `./start.sh` uruchamia grę na http://localhost:8347, `./start.sh siec` także dla osób w tej samej sieci. Wymaga pakietów `php` i `php-sqlite`.
- `api.php`: konta, zapis, pozycje graczy, prezenty, eventy, czat. `admin.php` i `panel.js`: panel admina. `serwer/baza.php`: baza, sesje, hamulce na zgadywanie haseł. `router.php`: podaje tylko pliki gry.
- `siec.js`: strona gracza. Pyta `api.php` co 0,7 s. Gdy serwera nie ma, gra działa dla jednej osoby i nie pokazuje logowania.
- Zanim gra zalogowanego gracza sama przeładuje stronę, musi poczekać na `SIEC.przedOdswiezeniem()`. Inaczej nowa strona wczyta stare konto. Dopóki serwer nie odpowie na `ja`, przycisk startu jest zablokowany, żeby nikt nie zaczął bez konta.
- Każdy zapis niesie `dzOd` (ile wpisów dziennika serwer już potwierdził), a serwer pamięta `$k['dzN']` i pomija powtórki, gdy jego odpowiedź zginęła po drodze.
- Odrzuconą próbę zapisu serwer trzyma w `ustawienia` pod kluczem `odrzut:numer gracza`. Tylko admin może pobrać zapis konta (decyzja właściciela): panel ma przy graczu „Pobierz zapis”: plik z zapisem, kontrolą i tą próbą, więc odrzucenie da się powtórzyć u siebie przez `sprawdzZapis()`.
- Prezent dnia: serwer sprawdza datę (tylko rośnie, najwyżej dzień do przodu), a nie liczbę godzin, bo gracz może odebrać go wieczorem i znowu rano. Gra bierze datę z zegara serwera.
- Zapis na serwer idzie obok pytań o `stan` (nie wolno na niego czekać w `obieg()`), bo inaczej na wolnym hostingu inni gracze stają co 8 s. Zalogowany nie zapisuje niczego do localStorage. Zacięcia od 0,25 s liczy `zaciecia` w `gra.js` i pokazują Opcje.
- Miniatury w oknach rysuje `miniatura()` dopiero, gdy je widać (`widze`). Nie rysuj wszystkich naraz w `maluj()`, bo Sprzęt i Atlas mają ich ponad 200.
- Innych graczy pokazujemy z opóźnieniem (`opoz` w `gra.js`), które samo rośnie do 4,5 s, gdy serwer się zacina. Nie wstawiaj im postojów przy spóźnionej odpowiedzi, bo wtedy łodzie i pasażerowie stają na 2 s.
- Ścinka dłuższa niż sekunda pokazuje na ekranie powód (`powodScinki`, `mierz` w `gra.js`). Nową ciężką pracę poza klatką owiń w `mierz(...)`.
- Tłumacz (`tl` w `jezyk.js`) szuka fraz w słowniku (`szukaj`). Nigdy nie składaj jednego wyrażenia regularnego ze wszystkich tekstów: Firefox budował je od nowa po sprzątaniu pamięci i gra po angielsku stawała na 3-6 s.
- Nie używaj `backdrop-filter` nad grą: w Firefoksie rozmycie zbijało otwarty panel do 7 klatek na sekundę. Płynność sprawdzaj też w Firefoksie, nie tylko w Chromium.
- Baza to `serwer/dane/splawik.sqlite` (poza gitem, nigdy jej nie wysyłaj ani nie kasuj). Do testów ustaw `SPLAWIK_DB=/inna/sciezka.sqlite PORT=8348 ./start.sh`.
- Zmiana tabel: podbij `BAZA_WERSJA` i dopisz krok w `zalozTabele()`, bo gracze mają już konta. MySQL trzyma numer wersji w `ustawienia` (`baza_wersja`); nowe tabele zakładają się same, a zmianę istniejącej tabeli trzeba dopisać dla obu baz. Adresy IP graczy są w tabeli `adresy`, a bany adresów w `bany_ip`; nie wysyłaj ich nigdzie na zewnątrz.
- Prezenty mają numer i trafiają do `S.prez`, żeby nikt nie dostał ich dwa razy. Właściciel chce móc rozdać z panelu wszystko, co jest w grze, więc każda nowa rzecz musi się tam znaleźć. Nowy typ prezentu dodaj w `TYPY_PREZENTOW`, w `RODZAJE` albo `dar()` w `gra.js`, w `panel.js` i na liście w `admin.php`; nowy event w `TYPY_EVENTOW`, `eventySerwera()` i `panel.js`.
- Nowe konto zawsze zaczyna od zera, a zalogowany gracz nie może wkleić kodu zapisu (decyzja właściciela, przeciw oszustwom).
- `serwer/kontrola.php` sprawdza każdy zapis: porównuje go z poprzednim i z dziennikiem zarobków (`zap(...)` w `gra.js`). Ryby i mutacje losują liczby z serwera (`SIEC.losy`). Zapis, który się nie zgadza, dostaje 422, a powód trafia do dziennika w panelu.
- Każde nowe źródło monet, ryb, doświadczenia albo rzeczy trzeba dopisać w `zap(...)` i w `kontrola.php`, inaczej uczciwi gracze będą odrzucani.
- Po każdej zmianie w `dane*.js` uruchom `node serwer/eksport.js` (odświeża `serwer/gra.json`). `./paczka.sh` robi to sam.
- Baza: SQLite albo MySQL (`serwer/config.php`, poza gitem). Tabele są w `schemat()` w `serwer/baza.php`; SQL musi działać w obu.
- `serwer/swiat.php`: pogoda, wydarzenia, władcy i Wielkie Łowy są wspólne, losuje je serwer (tabela `eventy`, `auto` w danych). Dokładne miejsce wylicza `miejsceW(strefa, numer eventu)`, więc u każdego jest to samo. Nigdy nie losuj ich w przeglądarce zalogowanego gracza.
- Ławice, butelki, pora dnia, spadające monety i paczki, cienie i skoki ryb oraz pioruny każdy wylicza ze wspólnego zegara `zegar()` (czas serwera) i `ziarno(...)`. Wszystko, co widać w świecie, ma być u każdego w tym samym miejscu: nie używaj tam `los()` ani `Math.random()`.
- `serwer/handel.php`: handel. Serwer zmienia oba zapisy w jednej transakcji i zapisuje numer wymiany (`hid`) w kontroli; zapis z innym `hid` dostaje 425. Lista rzeczy bez handlu jest w `naWymiane()` i w `NAGRODY_W` w `gra.js`: nagród, które gra daje za darmo, nie wolno tam wpuścić.
- `serwer/rynek.php`: rynek. Gracz wystawia jedną rzecz za monety albo za inną rzecz. Rzecz od razu schodzi z zapisu i leży w tabeli `rynek`, a zapłata czeka na odebranie. Każda zmiana zapisu idzie przez `zmienZapis()` i dostaje `hid`, tak jak handel. Okno jest w `gra.js` (`oknoRynku`), a oferty z nieznaną rzeczą gra pomija.
- Tropy (`TROPY` w `dane12.js`): trzy zagadki dziennie, u każdego te same. Rybę dnia liczy `tropRyba()` w `gra.js` i w `kontrola.php`, oba muszą dawać to samo.
- Pływający Targ (`rysujTarg`, miejsce `TARG` w `gra.js`) to barka w Spokojnej Zatoce: pokazuje cztery najnowsze oferty, a E otwiera Rynek.
- Więcierze (`S.wiec`, `postawWiec`, `wyciagnijWiec` w `gra.js`): kosz z przynętą, ryba co 4 minuty, najwyżej 6. Czas postawienia pamięta serwer (`$k['wiec']`), a ryby idą w dzienniku z rodzajem `wiec`.
- Gesty wydry (`GESTY` w `rysunki.js`, `zrobGest` w `gra.js`): klawisze 1-9 albo okno Gracze online. Inni widzą je przez pole `gest` w `stan`. Bez ruchu wydra sama ziewa, a po minucie zasypia.
- Wspólny połów (`serwer/swiat.php`, tabela `polow`, `oknoPolowu` w `gra.js`): jeden cel dnia dla wszystkich. Serwer liczy ryby z przyjętych zapisów (`$k['sw']`) i wysyła nagrodę jako prezent, raz na dzień i gracza.
- Turniej Graczy (`serwer/swiat.php`, tabela `turg`, `oknoTurg` i `nowyTurg` w `gra.js`): pierwsze 10 minut każdej godziny. Punkty liczy serwer z przyjętych zapisów (`$k['sw']`), a nagroda idzie jako prezent, raz na turniej i gracza. Podium liczy się od dwóch graczy.
- Nurkowanie (`zanurz`, `nurkuj`, `rysujNur` w `gra.js`): łup z jednego nurkowania musi się zmieścić w limicie 35 × baza łowiska z `kontrola.php`. Magnes i tarcza nie dają monet, więc go nie zmieniają.
- Kompani w świecie: rysuj ich przez `kompanZyje` w `gra.js`, bo dodaje reakcje (radość, strach, sen, wypatrywanie) wspólne dla wszystkich.
- Ognisko na Przystani (`OGNISKO`, `ogien`, `rysujOgnisko` w `gra.js`): pali się nocą, w deszczu słabiej. Siadanie to gest `pianka`, więc widzą je inni gracze; nie daje żadnych nagród.
- Pogody są w `POGODY` (`dane.js`, `dane2.js`, `dane12.js`), a rysunki w `blask.js` (`wiatr`, `zacmienie`, `przyplyw`...). Nowa pogoda sama trafia do losowania na serwerze i do panelu; potrzebuje jeszcze wpisu w `EN`.
- Prognoza (`prognoza()` w `serwer/swiat.php`, `oknoPrognozy` w `gra.js`): serwer trzyma kolejkę następnych pogód w `swiat.prog` i z niej bierze każdą zmianę.
- Pomoc w holu (`POMOC`, `pomocnicy` w `gra.js`): każdy gracz obok dodaje 10% do szybkości holu, najwyżej trzech. Liczy się samo z pozycji, bez zapisu.
- Mapy skarbów (`SKARB`, `S.skarb`, `wylowSkarb` w `gra.js`): 6% ryb daje mapę, najwyżej jedna naraz. Los, miejsce i nagroda wynikają z numeru losu ryby, a serwer pamięta mapę w `$k['mapa']` i wypłaca skarb raz.
- Listy w butelkach (`LISTY` w `dane13.js`, `S.listy`): co trzecia butelka daje następny list, a czyta się je w Atlasie. To sama opowieść, bez nagród.
- Gablota Zgub (`ZGUBY` w `dane13.js`, `S.zguby`): 12% ryb ze Strychu Świata (31) daje nową zgubę. Sama kolekcja, bez nagród, tak jak listy.
- Muzyka układa się sama z akordów w `NASTROJE` (`gra.js`). Tajne mapy mają nastrój w `NASTROJ_MAPY`, w kolejności łowisk: nowa mapa potrzebuje tam wpisu.
- Nowa mapa potrzebuje wpisu w każdej z tabel: `STREFY`, `WYSPY`, `KOLORY_WYSP`, `DRZEWA`, `WLADCY`, `RELIKTY`, `RELIKT_OZDOBA`, `RELIKT_KOLOR`, `KRAJ`, `KLIMAT`, `NASTROJ_MAPY`. Bez ozdoby reliktu gra się wywala przy jego rysowaniu.
- Tryb zdjęć (`foto`, `zdjecie` w `gra.js`): klawisz P albo Opcje. Nowy stały element interfejsu dopisz do listy `body.foto` w `style.css`. Akcja z `AKCJE`, która zamyka okno, musi oddać `true`.
- Wraki i ruiny na dnie (`ruina` w `gra.js`): pięć rodzajów, miejsce z `ziarno(...)`, sama ozdoba. Na głębokich łowiskach dna nie widać, więc się nie rysują.
- Balony i klucze gęsi (`balony` w `gra.js`): latają nad horyzontem trasami ze wspólnego zegara, sama ozdoba.
- Zwierzaki na wyspach (`ZYCIE`, `zycieWyspy` w `gra.js`): rodzaj zależy od typu wyspy, trasa idzie ze wspólnego zegara. To tylko ozdoba. Spokojnie stojąca wydra może zwierzaka pogłaskać (E, `glaszcz`): bez nagród, tylko gatunek trafia do Albumu Zwierzaków (`S.glask`, `ALBUM_ZW` w `dane13.js`). Nowy gatunek potrzebuje nazwy w `ZW_N`, wpisu w `ALBUM_ZW` i `EN`, a rysunek w `rysujZw`.
- Krok wyprawy `styl` (`s`: klucz ze `STYLE`) liczy ryby o danym zachowaniu; styl każdej ryby trafia do `gra.json` jako `st`.
- Styl `lustrzana` (`LUSTRZANE` w `dane13.js`, ruch w `nowyRuch`): ryba robi odwrotnie niż pole. Nie wzmacniaj odbicia (`.45`) bez próby botem: przy `.65` gracz, który tylko goni rybę, przegrywa zawsze.
- Styl `kurier` (`KURIERZY` w `dane13.js`, ruch w `nowyRuch`): koperta na pasku (`R.adres`) pokazuje, dokąd ryba zaraz popłynie.
- Styl `pilka` (`PILKI` w `dane13.js`, ruch w `nowyRuch`): ryba odbija się od krawędzi i przyspiesza (`R.odb`), a po piątym odbiciu odpoczywa. Strzałki na pasku pokazują kierunek.
- Wędrowna Żółwica (`zolwica`, `rysujZolwice` w `gra.js`): co 10 minut wynurza się na innym zwykłym łowisku, miejsce idzie ze wspólnego zegara. E ją woła. Bez nagród i bez zapisu.
- Poczta Wydry (`POCZTA`, `pocztaZrob`, `rysujSkrzynke` w `gra.js`, `S.poczta`): na zwykłych wyspach stoi skrzynka i co 10 minut daje jedną paczkę. Adres liczą `pocztaCel()` i `kontrola.php` (`nadaj`, `dorecz`), oba muszą dawać to samo. Dostawa do 90 s to premia 1,5 raza. Krok wyprawy `dostawa` liczy doręczone paczki, a serwer liczy je z wpisów `dorecz`.
- Album Znaczków (`ZNACZKI` w `dane13.js`, `S.znaczki`): znaczek wyspy za dostawę, złoty za ekspres. Sama kolekcja, bez nagród.
- Krok wyprawy `skarb` liczy skarby wyłowione z map (`wylowSkarb`), a serwer liczy je z wpisów `wykop`.
- Krok wyprawy `gatunki` liczy z Atlasu ryby z tajnych map, które mają warunek (`pogodoweTajne` w `dane13.js` i `$krok` w `kontrola.php`).
- Krok wyprawy `pog` (`p`: klucz z `POGODY`) liczy ryby złowione podczas danej pogody.
- Łodzi z `lim: 1` nie ma w sprzedaży (decyzja właściciela): można je dostać tylko z panelu, z handlu albo z rynku. Pilnuje tego też `kontrola.php`.
- `serwer/aktualizacja.php`: przycisk w panelu admina pobiera pliki z `main` na GitHubie (repo musi być publiczne). Nowy rodzaj pliku dopisz do `plikGry()`. Wszystko, co trafi na `main`, trafi do graczy po kliknięciu, więc `main` musi zawsze działać.
- `./paczka.sh` dopisuje też w `index.html` skróty plików (`?v=...`), żeby po aktualizacji przeglądarka nie mieszała starych plików z nowymi.
- `./paczka.sh` składa całą grę w `install.php` z szablonu `serwer/instalator.szablon.php`. Uruchom go przed każdym commitem, bo gotowy `install.php` jest w repo. Pliki gry dla nowej wersji dopisz do listy w `paczka.sh`.
- Limity w `kontrola.php` muszą wytrzymać najszybszą łódź i pasażera: butelki liczymy osobno dla każdego łowiska (`$k['but']`).
- Test kontroli: `SPLAWIK_TEMPO=25` przyspiesza jej zegar, żeby bot mógł grać szybciej. Nigdy nie ustawiaj tego na prawdziwym serwerze.

## Zapis gry
- localStorage, klucz `splawik-zapis-1`. Numery wędek, łodzi, łowisk i identyfikatory są w zapisach graczy: nie zmieniaj ich kolejności i nie usuwaj.
- Nowe pole dodaj i w `nowy()`, i w `oczysc()`. `oczysc` nie ufa danym i musi wczytać stare zapisy.

## Uruchamianie i testy
- `./start.sh`, potem http://localhost:8347. Do testów używaj osobnej bazy i portu (wyżej), żeby nie ruszać kont i zapisu właściciela.
- Składnia: `for f in *.js; do node --check $f; done`
- W konsoli jest `SPLAWIK`: `S` (zapis), `R` (stan łowienia), `krok(dt)`, `wcisnij()`, `pusc()`, `otworz(panel)`, `zacznijWyd(id)`, `zacznijLowy(id, strefa)`, `odpal(pokaz, moc)`, `wladca(odstęp)`, `ustaw(pogoda)`, `rysuj()`.
- Trudność sprawdzaj botem z opóźnieniem ok. 300 ms, bo bot bez opóźnienia wygrywa wszystko.

## Git
- Commity z konta właściciela, bez dopisków o współautorstwie AI.
- Najnowsza wersja gry jest zawsze na `main`. Gdy pracujesz dla właściciela (konto `walizka`), wysyłaj zmiany prosto na `main`, bez dodatkowych gałęzi.
- Gdy pracujesz dla kogoś innego, zrób osobną gałąź i otwórz pull request do `main`. Zatwierdza go właściciel.

## Stan
- Gotowe: 215 wędek (4 tylko dla admina, najdroższa za 32 mld), 269 ryb, 33 łowiska (24 tajne), 76 mutacji, 33 władców, 17 bestii, 36 kompanów, 34 stroje, 29 łodzi, 19 dań, 13 losowych wydarzeń i 20 eventów admina, ranking, tytuły, perki do 5, 10 i 15 (wyprawy `perk10` i `perk15`).
- Do sprawdzenia: prawdziwy telefon, dźwięk na słuch, tempo zarabiania przy zwykłej grze.
