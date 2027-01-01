'use strict';
// Aktualizacja 8: wędki z pokazami, własne mutacje, Turbo, questy na perki i Wielkie Łowy.

// Mutacje tylko z najlepszych wędek (waga 0: nie losują się normalnie)
[
  ['brylantowa', 'Brylantowa', 14, '#ff9fe0', '#ffffff', '#a8f0ff'], ['naelektryzowana', 'Naelektryzowana', 10, '#3f6fff', '#e8f4ff', '#ffe23f'], ['dyskotekowa', 'Dyskotekowa', 11, '#b03fff', '#ff8fe0', '#7fffe0'],
  ['wulkaniczna', 'Wulkaniczna', 12, '#3a1c1c', '#ff6a2f', '#ffd24f'], ['zerowa', 'Zerowa', 12, '#c8f4ff', '#ffffff', '#5fb8ff'], ['glebinowa', 'Głębinowa', 13, '#1f1240', '#a05fe0', '#ffc0f0'],
  ['kometowa', 'Kometowa', 15, '#1f3f8f', '#7fe8ff', '#ff9fe0'], ['zagieta', 'Zagięta', 18, '#0a0612', '#a86fff', '#ffb05f'], ['smocza', 'Smocza', 14, '#d83a2f', '#ffcf8f', '#ffd24f'],
  ['zatrzymana', 'Zatrzymana', 17, '#d8d8e0', '#ffffff', '#ffc83d'], ['upiorna', 'Upiorna', 13, '#5fa89f', '#e8fffa', '#9ff5e4'], ['feniksowa', 'Feniksowa', 16, '#ff5a1f', '#ffe07a', '#ffffff'],
  ['senna', 'Senna', 19, '#6f5fd8', '#e8d8ff', '#ffe89a'], ['laserowa', 'Laserowa', 16, '#0f3f3a', '#7fffd0', '#ffffff'], ['swietlna', 'Świetlna', 17, '#fffbe0', '#ffffff', '#7ff0ff'],
  ['kolysankowa', 'Kołysankowa', 20, '#4f3fb0', '#ffe04f', '#fff8c8'], ['jokerowa', 'Jokerowa', 15, '#e8304f', '#fffdf5', '#26303c'], ['prehistoryczna', 'Prehistoryczna', 22, '#5a6f5f', '#e8dcc0', '#d9452b'],
  ['wszechbarwna', 'Wszechbarwna', 30, '#ff5f7f', '#ffe04f', '#5fb8ff'], ['krolewska', 'Królewska', 25, '#5f2fa0', '#ffd23f', '#ff4f7f'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const zMut = (i, k, v) => WEDKI[i].pas.push(['m_' + k, v]);
// Starsze dobre wędki też dostają swoje
[[84, 'dyskotekowa', 12], [85, 'kolysankowa', 18], [91, 'wszechbarwna', 8], [97, 'krolewska', 15], [101, 'brylantowa', 12], [105, 'naelektryzowana', 14], [109, 'senna', 18], [113, 'krolewska', 20]].forEach(q => { WEDKI[q[0]].pas ||= []; zMut(...q); });

// Numery 114–149. Nie zmieniać kolejności, są w zapisach.
wyj('Lukrowa Laska', null, [], [1.5, 1.9, .1, .34, 2500], '#ff8fb8', [['tornado', 40], ['turbo', 20]], 'tecza', 'Nie lizać. Dobra, raz można.');
wyj('Dzwon Syriusza', null, [], [2.3, 2, .115, .42, 12000], '#9ff5e4', [['statek', 6], ['m_upiorna', 15]], 'gwiazdy', 'Dzwoni, gdy załoga widmo ma głód.');
wyj('Zaparzaczka Smoka', null, [], [2.8, 2.1, .125, .46, 20000], '#c85a34', [['smok', 5], ['m_smocza', 16]], 'ogien', 'Smok mieszka w czajniku i płaci żarem.');
wyj('Wskazówka Zegarmistrza', null, [], [3.2, 2.5, .135, .5, 40000], '#ffc83d', [['stopczas', 2.5], ['m_zatrzymana', 15]], 'gwiazdy', 'Zawsze jest za pięć ryba.');
wyj('Latawiec Satelita', null, [], [3.9, 2.7, .15, .56, 70000], '#7fffd0', [['laser', 5], ['turbo', 40], ['m_laserowa', 15]], 'gwiazdy', 'Miał być do zabawy. Ma laser.');
wyj('Łapacz Snów', null, [], [4.6, 2.9, .17, .62, 99999], '#c89bff', [['portal', 30], ['gwiazdozbior', 4], ['m_senna', 18]], 'gwiazdy', 'Łapie sny, koszmary odsyła z paragonem.');
wyj('Talia Oszusta', null, [], [1.9, 2, .11, .4, 6000], '#e8304f', [['karty', 12], ['m_jokerowa', 12]], 'ogien', 'Pięć asów to nie błąd, to strategia.');
wyj('Flet Wieloryba', null, [], [3.6, 2.6, .145, .54, 99999], '#5fa8e0', [['wieloryb', 12], ['turbo', 30]], 'lod', 'Zagraj trzy nuty i odsuń się.');
wyj('Popiół i Blask', null, [], [3.4, 2.5, .14, .52, 50000], '#ff8f3f', [['odrodzenie', 55], ['m_feniksowa', 16]], 'ogien', 'Spala się co wieczór. Rano jak nowa.');
wyj('Pierwsza Gwiazda', null, [], [6, 3.4, .2, .7, 99999], '#ffffff', [['szal', 3], ['dziura', 2.5], ['turbo', 50], ['m_krolewska', 20]], 'tecza', 'Od niej zaczęło się niebo.');
wyj('Burzomiot', 400000, [4], [2, 1.9, .108, .4, 10000], '#ffe23f', [['piorun', 7]], 'ogien', 'Prognoza pogody: ty.');
wyj('Kula Zabawy', 700000, [5], [2.2, 2, .115, .42, 25000], '#ff8fe0', [['disco', 12]], 'tecza', 'Ryby przychodzą dla muzyki, zostają na kolację.');
wyj('Ninja z Pomostu', 1200000, [6], [2.4, 2.1, .12, .44, 28000], '#8f7fd8', [['klony', 2.5]], '', 'Było was trzech, ale nikt nie zauważył.');
wyj('Zero Absolutne', 500000, [3], [2.1, 1.9, .11, .41, 10000], '#8fdcff', [['lodospad', 14], ['m_zerowa', 10]], 'lod', 'Zimniej już się nie da. Sprawdzali.');
wyj('Syn Wulkanu', 800000, [4], [2.3, 2, .115, .43, 20000], '#ff5a2f', [['wulkan', 14], ['m_wulkaniczna', 14]], 'ogien', 'Dziedziczny temperament.');
wyj('Macki z Głębin', 1500000, [5], [2.5, 2.1, .12, .45, 30000], '#a05fe0', [['macki', 10], ['m_glebinowa', 14]], 'gwiazdy', 'Ma osiem pomysłów naraz.');
wyj('Tysiąc Cięć', 3000000, [6], [2.8, 2.4, .128, .47, 35000], '#ff5f8f', [['ciecia', 1.6], ['turbo', 25]], '', 'Sushi, zanim zdążysz pomyśleć „ryż”.');
wyj('Deszcz Komet', 9000000, [8], [3.4, 2.6, .145, .54, 70000], '#7fe8ff', [['komety', 4], ['m_kometowa', 16]], 'gwiazdy', 'Pomyśl życzenie. Pięć razy.');
wyj('Horyzont Zdarzeń', 22000000, [8], [4, 2.8, .16, .58, 99999], '#a86fff', [['dziura', 2.5], ['m_zagieta', 16]], 'gwiazdy', 'Stąd nie ucieka nawet światło. Ani okoń.');
wyj('Królowa Brylantów', null, [], [10, 5, .27, .8, 99999], '#4fe0a4', [['szal', 10], ['turbo', 200], ['m_brylantowa', 60]], 'tecza', 'Wchodzi pierwsza, świeci ostatnia.');
wyj('Turbośrubka', 2500, [0], [.5, 1.4, .06, .18, 120], '#ffc83d', [['turbo', 10]], '', 'Mała, tania i bardzo się śpieszy.');
wyj('Rakieta Dziadka', 900000, [3], [2.2, 2.3, .115, .42, 20000], '#ff6a4d', [['turbo', 60]], 'ogien', 'Dziadek mówi, że jest legalna.');
wyj('Nadświetlna', 5000000, [7], [2.6, 3, .12, .44, 40000], '#7ff0ff', [['turbo', 110], ['m_swietlna', 15]], 'gwiazdy', 'Złowiłeś rybę, zanim zarzuciłeś.');
wyj('Karmelowy Błysk', 600000, [13], [2.2, 2.1, .115, .42, 15000], '#ffb05f', [['gwiazdozbior', 5], ['turbo', 20]], 'tecza', 'Ciągnie się, ale szybko.');
wyj('Kotwica Bosmana', 900000, [14], [2.4, 2.1, .12, .44, 30000], '#6fd8c8', [['statek', 7], ['skarb', 15], ['m_upiorna', 14]], 'lod', 'Bosman nadal wydaje rozkazy.');
wyj('Samowar', 2600000, [15], [2.9, 2.3, .13, .48, 35000], '#e07f4f', [['smok', 6], ['xp', 40], ['m_smocza', 15]], 'ogien', 'Herbata z dymem, dym ze smokiem.');
wyj('Kukułka', 7000000, [16], [3.1, 2.6, .14, .52, 50000], '#e0a85f', [['stopczas', 3], ['turbo', 40], ['m_zatrzymana', 14]], 'gwiazdy', 'Kuka tylko wtedy, gdy ma rację.');
wyj('Śmigłowiec', 18000000, [17], [3.8, 2.9, .155, .57, 90000], '#8fd0ff', [['tornado', 60], ['turbo', 60]], 'lod', 'Startuje bez pozwolenia wieży.');
wyj('Poduszka Losu', 50000000, [18], [4.5, 3, .17, .62, 99999], '#ffe89a', [['portal', 35], ['karty', 15], ['m_senna', 18]], 'gwiazdy', 'Prześpij się z tą decyzją.');
wyj('Wszystko Naraz', null, [], [5, 3.2, .185, .66, 99999], '#ff8fd8', [], 'tecza', 'Instrukcja ma 400 stron. Nikt nie przeczytał.');
// Wędki bestii z Wielkich Łowów, 144–149
wyj('Szczęka Megalodona', null, [], [3, 2.3, .13, .48, 99999], '#c8d4dc', [['ciecia', 1.8], ['olbrzym', 15], ['m_prehistoryczna', 14]], '', 'Dwieście siedemdziesiąt sześć zębów i jeden haczyk.');
wyj('Ramię Krakena', null, [], [2.6, 2.2, .125, .46, 60000], '#e0506f', [['macki', 13], ['podwoj', 20], ['m_glebinowa', 16]], 'ogien', 'Zostało siedem. Nie jest zły.');
wyj('Kręgosłup Węża', null, [], [2.4, 2.4, .12, .44, 40000], '#6fd89a', [['tornado', 50], ['turbo', 35]], 'lod', 'Zgina się tam, gdzie nie powinien.');
wyj('Skrzydło Praplaszczki', null, [], [2.8, 2.5, .13, .48, 60000], '#7f9fe8', [['laser', 6], ['magnes', .4], ['m_laserowa', 13]], 'gwiazdy', 'Lata nisko, ale z klasą.');
wyj('Korona Meduzy', null, [], [3.3, 2.5, .14, .52, 80000], '#ff9ff0', [['piorun', 10], ['disco', 10], ['m_naelektryzowana', 18]], 'tecza', 'Kopie prądem w rytmie walca.');
wyj('Latarnia Otchłani', null, [], [3.7, 2.7, .15, .56, 99999], '#ffe07a', [['dziura', 2.5], ['noc', 2], ['m_zagieta', 14]], 'gwiazdy', 'Im ciemniej, tym lepiej ją widać.');
Object.assign(WYGLADY, { 144: ['kosc', 'szczeka', 19], 145: ['macka', 'kwiatmacek', 17], 146: ['kosc', 'smok', 17], 147: ['szklo', 'fala', 18], 148: ['koral', 'meduza', 18], 149: ['kosmos', 'latarnia', 17] });
Object.assign(OZDOBY, {
  szczeka(c, r, k, t) { const o = .5 + Math.sin(t * 2.5) * .16; for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(-o * .5); c.fillStyle = '#8fa0ac'; c.beginPath(); c.moveTo(r * .1, r * .8); c.quadraticCurveTo(r * 1.3, r * .3, r * .75, -r * 1.35); c.quadraticCurveTo(r * .75, -r * .1, 0, r * .3); c.fill(); for (let i = 0; i < 4; i++) wielokat(c, [[r * (.66 - i * .06), -r * (.95 - i * .34)], [r * (.12 - i * .02), -r * (.8 - i * .34)], [r * (.64 - i * .08), -r * (.62 - i * .34)]], '#ffffff'); c.restore(); } owal(c, 0, r * .6, r * .3, r * .3, '#d9452b'); },
  kwiatmacek(c, r, k, t) { for (let j = 0; j < 6; j++) { const a = -1.571 + (j - 2.5) * .62; for (let i = 0; i < 9; i++) { const q = i / 8, g = a + Math.sin(t * 3 + j + q * 3) * .3 * q; owal(c, Math.cos(g) * r * 1.3 * q, r * .4 + Math.sin(g) * r * 1.5 * q, r * .26 * (1.1 - q), r * .26 * (1.1 - q), j % 2 ? k : ciemniej(k, .25)); } } owal(c, 0, r * .4, r * .42, r * .42, k); owal(c, 0, r * .35, r * .2, r * .2, '#ffe07a'); },
  meduza(c, r, k, t) { for (let i = -2; i < 3; i++) { c.strokeStyle = i % 2 ? k : '#ffffff'; c.lineWidth = r * .13; c.beginPath(); for (let j = 0; j < 7; j++) c.lineTo(i * r * .32 + Math.sin(t * 4 + j + i) * r * .14, r * (.05 + j * .18)); c.stroke(); } const m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 0, -r * .3, r * 1.4, r * 1.2, k); c.globalAlpha = m; c.fillStyle = k; c.beginPath(); c.arc(0, 0, r, 3.14, 6.29); c.quadraticCurveTo(0, r * .35, -r, 0); c.fill(); owal(c, -r * .35, -r * .5, r * .25, r * .16, '#ffffffbb', -.5); wielokat(c, [[-r * .5, -r * .8], [-r * .62, -r * 1.45], [-r * .22, -r * 1.05], [0, -r * 1.6], [r * .22, -r * 1.05], [r * .62, -r * 1.45], [r * .5, -r * .8]], '#ffd23f'); },
});
for (const k in MUTACJE) if (MUTACJE[k].tylko === '') { const l = WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n); MUTACJE[k].tylko = 'Tylko z wędkami: ' + l.join(', '); }

// ---------- perki (talenty) ----------
Object.assign(TALENTY, {
  szybkie:     { g: 'Siłacz', n: 'Szybkie łapy',  d: n => `ryby łapiesz o ${n * 6}% szybciej` },
  cierpliwosc: { g: 'Siłacz', n: 'Cierpliwość',   d: n => `postęp spada o ${n * 4}% wolniej, gdy ryba ucieka` },
  pluca:       { g: 'Siłacz', n: 'Wielkie płuca', d: n => `+${n * 3} s powietrza pod wodą` },
  showman:     { g: 'Łowca',  n: 'Showman',       d: n => `pokazy wędek odpalają się o ${n * 5}% częściej` },
  pogromca:    { g: 'Łowca',  n: 'Pogromca',      d: n => `władcy i bestie warci ${n * 10}% więcej i trochę słabsi` },
  kucharz:     { g: 'Kupiec', n: 'Mistrz patelni', d: n => `dania działają o ${n * 10}% dłużej` },
  rozped:      { g: 'Kupiec', n: 'Rozpęd',        d: n => `passa podnosi cenę do ${(10 + n) * 2}%` },
});
Object.assign(RUNY, {
  ped:      { n: 'Runa Pędu',      waga: 14, d: 'ryby łapiesz o 30% szybciej', hol: .3 },
  rakieta:  { n: 'Runa Rakiety',   waga: 4,  d: 'ryby łapiesz o 70% szybciej', hol: .7 },
  wir:      { n: 'Runa Wiru',      waga: 11, d: 'brania szybsze o 20% i +20 szczęścia', tempo: 1.2, szcz: .2 },
  gora:     { n: 'Runa Góry',      waga: 9,  d: 'trzy razy większy udźwig i trochę spokoju', kg: 3, spok: .06 },
  alchemia: { n: 'Runa Alchemii',  waga: 6,  d: 'mutacje trzy razy częściej', mut: 3 },
  krol:     { n: 'Runa Króla',     waga: 5,  d: 'ryby warte 40% więcej', cena: 1.4 },
  legenda:  { n: 'Runa Legendy',   waga: 1,  d: '+120 szczęścia, większe pole, spokój, ceny +25% i hol o 25% szybszy', szcz: 1.2, kontr: .04, spok: .1, cena: 1.25, hol: .25 },
});

// ---------- wyprawy ----------
// perk: po ukończeniu perki rosną do tylu punktów, pkt: punkty w prezencie, po2: najpierw ta wyprawa
WYPRAWY.unshift(
  { id: 'perk10', n: 'Trening wydry', kto: 'Bóbr', po: 1, perk: 10, pkt: 5, kroki: [
    { tx: 'Masz talent, ale brakuje ci kondycji. Pokaż dziesięć czystych holi.', t: 'czysto', cel: 10 }, { tx: 'Dobrze. Teraz coś, co się szarpie.', t: 'rzad', r: 2, cel: 10 }, { tx: 'Karnet na siłownię. Dla bobra zniżka, dla ciebie nie.', t: 'daj', cel: 15000 }] },
  { id: 'perk15', n: 'Mistrz ponad mistrze', kto: 'Kapitan', po: 4, po2: 'perk10', perk: 15, pkt: 10, kroki: [
    { tx: 'Dziesiątka? Rozgrzewka. Przynieś mi olbrzymy.', t: 'olb', cel: 10 }, { tx: 'Trzy legendy. Bez wymówek.', t: 'rzad', r: 4, cel: 3 }, { tx: 'Czterdzieści holi bez błędu. Liczę.', t: 'czysto', cel: 40 }, { tx: 'Medal sam się nie odleje.', t: 'daj', cel: 2000000 }] },
);
WYPRAWY.push(
  { id: 'cukier', n: 'Słodka zmowa', kto: 'Żółw', po: 2, w: 114, kroki: [
    { tx: 'Ktoś słodzi morze. Złów świadków.', t: 'rzad', r: 1, cel: 15 }, { tx: 'Cukiernik mówi za opłatą.', t: 'daj', cel: 12000, otw: 13 }, { tx: 'Cukrowy Brzeg jest na mapie. Umyj potem zęby.', t: 'strefa', z: 13, cel: 12 }] },
  { id: 'karty', n: 'Partia z oszustem', kto: 'Bóbr', po: 3, w: 120, kroki: [
    { tx: 'Szop wygrał mój dom. Odegraj go.', t: 'czysto', cel: 7 }, { tx: 'Wpisowe do stołu.', t: 'daj', cel: 40000 }, { tx: 'Teraz połóż na stół coś epickiego.', t: 'rzad', r: 3, cel: 4 }] },
  { id: 'wrak', n: 'Dzwon spod fal', kto: 'Kapitan', po: 4, w: 115, kroki: [
    { tx: 'Syriusz zatonął w deszczu. W deszczu go szukaj.', t: 'mokro', cel: 10 }, { tx: 'Załoga zna hasło: „epicko”.', t: 'rzad', r: 3, cel: 6, otw: 14 }, { tx: 'Wrak jest na mapie. Zadzwoń, gdy skończysz.', t: 'strefa', z: 14, cel: 15 }] },
  { id: 'herbata', n: 'O piątej na dnie', kto: 'Sowa', po: 5, w: 116, kroki: [
    { tx: 'Smok zaprasza na herbatę. Przychodzi się nocą.', t: 'noc', cel: 20 }, { tx: 'Wypada przynieść prezent.', t: 'daj', cel: 200000, otw: 15 }, { tx: 'Herbaciane Źródła są na mapie. Nie siorb.', t: 'strefa', z: 15, cel: 18 }] },
  { id: 'zegar', n: 'Pięć minut wcześniej', kto: 'Czapla', po: 6, w: 117, kroki: [
    { tx: 'Zegarmistrz ceni refleks. Zacinaj błyskawicznie.', t: 'szybko', cel: 25, otw: 16 }, { tx: 'Zegarowa Zatoka jest na mapie. Nie spóźnij się.', t: 'strefa', z: 16, cel: 20 }, { tx: 'I równo jak w zegarku.', t: 'czysto', cel: 20 }] },
  { id: 'chmury', n: 'Ryby, które latają', kto: 'Żółw', po: 7, w: 118, kroki: [
    { tx: 'Widziałem rybę w chmurach. Miała dziwny kolor.', t: 'mut', cel: 20 }, { tx: 'Bilet na balon. W jedną stronę taniej.', t: 'daj', cel: 2500000, otw: 17 }, { tx: 'Podniebny Port jest na mapie. Nie patrz w dół.', t: 'strefa', z: 17, cel: 22 }] },
  { id: 'wieloryb', n: 'Przyjaciel ogromny', kto: 'Kapitan', po: 7, w: 121, kroki: [
    { tx: 'On lubi duże prezenty.', t: 'olb', cel: 15 }, { tx: 'Mieszka w Czarnej Głębi. Posiedź z nim.', t: 'strefa', z: 5, cel: 30 }, { tx: 'I zagraj mu legendę.', t: 'rzad', r: 4, cel: 5 }] },
  { id: 'sen', n: 'Ostatnia mapa', kto: 'Sowa', po: 8, w: 119, kroki: [
    { tx: 'Są miejsca, do których płynie się z zamkniętymi oczami.', t: 'noc', cel: 35 }, { tx: 'Pokaż mi atlas. Gruby atlas.', t: 'atlas', cel: 90, otw: 18 }, { tx: 'Dno Snów jest na mapie. Wróć, zanim zadzwoni budzik.', t: 'strefa', z: 18, cel: 25 }] },
  { id: 'brylant', n: 'Pokaz Królowej', kto: 'Czapla', po: 7, w: 133, kroki: [
    { tx: 'Królowa nie wychodzi do byle kogo. Pokaż styl.', t: 'czysto', cel: 15000 }, { tx: 'Publiczność lubi kolory. Dużo kolorów.', t: 'mut', cel: 18000 }, { tx: 'W pierwszym rzędzie siadają tylko mity.', t: 'rzad', r: 5, cel: 2250 }, { tx: 'Brylanty kosztują. Trzy miliardy siedemset pięćdziesiąt milionów i jest twoja.', t: 'daj', cel: 3750000000 }] },
);
FABULA.push(
  { n: 'List w butelce', kto: 'Kapitan', tx: 'Myślałeś, że to koniec? Morze dopiero się obudziło.', t: 'mut', cel: 15, nag: 4000000 },
  { n: 'Morze ma głos', kto: 'Sowa', tx: 'Laguna śpiewa coraz ciszej. Sprawdź dlaczego.', t: 'strefa', z: 6, cel: 30, nag: 5000000 },
  { n: 'Ogień, który wraca', kto: 'Bóbr', tx: 'Legendy zostawiają popiół. Z popiołu wykuję ci coś, co się nie poddaje.', t: 'rzad', r: 4, cel: 12, nag: 7000000, w: 122 },
  { n: 'Sto imion', kto: 'Czapla', tx: 'Drugie wydanie atlasu. Grubsze.', t: 'atlas', cel: 105, nag: 10000000 },
  { n: 'Niemożliwa ryba', kto: 'Żółw', tx: 'Mój dziadek kłamał, że złowił pięć mitycznych. Zrób to naprawdę.', t: 'rzad', r: 5, cel: 5, nag: 15000000 },
  { n: 'Pierwsza gwiazda', kto: 'Kapitan', tx: 'Oddaję ci ster. Zostań na oceanie, aż zapali się pierwsza.', t: 'strefa', z: 8, cel: 80, nag: 40000000, w: 123 },
);

// ---------- Wielkie Łowy ----------
// od: najdalsze odkryte łowisko, od którego bestia się pojawia; w: wędka za pierwszą wygraną
const BESTIE = [
  ['megalodon',   'Megalodon',            1, 144, 'rekin',     27, ['#5f7384', '#e8eef2', '#d9452b'], 'blizny', 'Wymarł. Nikt mu nie powiedział.'],
  ['kraken',      'Kraken',               2, 145, 'kalmar',    21, ['#b8304f', '#ffb0a0', '#ffe07a'], 'kropki', 'Zatopił sto statków i jedną tratwę z litości.'],
  ['waz',         'Wielki Wąż Morski',    2, 146, 'wegorz',    15, ['#2f8f6a', '#d8f0a0', '#ffd24f'], 'pasy',   'Na mapach rysowali go kartografowie bez pomysłu na krawędzie.'],
  ['praplaszczka', 'Praplaszczka',        3, 147, 'plaszczka', 29, ['#4f6fc8', '#e0ecff', '#7fffd0'], 'luski',  'Cień, który ma własny cień.'],
  ['cesarzowa',   'Cesarzowa Meduz',      4, 148, 'meduza',    29, ['#ff8fe8', '#ffe8ff', '#ffd23f'], '',       'Dwór liczy tysiąc parasolek.'],
  ['latarnik',    'Latarnik Otchłani',    5, 149, 'latarnia',  31, ['#1f1a3f', '#6f5fb0', '#ffe07a'], 'blizny', 'Zaprasza bliżej. Nie idź bliżej.'],
].map(([id, n, od, w, s, h, c, p, d]) => ({ id: 'b-' + id, n, od, w, s, h, c, p, d, r: 5, wedka: w, z: 0, kg: [20000, 90000], bestia: true }));
BESTIE.forEach(b => { RYBA[b.id] = b; });
// Bestia jest warta tyle samo na każdym łowisku; premia jest za pierwszą wygraną
const BESTIA_CENA = 50000000, BESTIA_PREMIA = 25000000, BESTIA_AKW = 5000000, BESTIA_MUT = 35, BESTIA_OLB = 10; // BESTIA_AKW: najwyżej tyle liczy się bestia w akwarium; BESTIA_MUT i BESTIA_OLB: szansa w % na mutację i olbrzyma, losuje serwer
WLADCY.forEach(w => { RYBA[w.id] = w; });
OSIAGNIECIA.push(['bestie', 'Różne bestie z Wielkich Łowów', [1, 3, 6], s => Object.keys(s.bestie).length]);

// Wędki wycofane z gry: numer zostaje (jest w zapisach), ale nikt nie może ich mieć. cena: zwrot, prezent: dodatek dla właścicieli
const WYCOFANE = { 143: { cena: 150000000, prezent: 50000000 } };
