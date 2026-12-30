'use strict';
// Aktualizacja 3: wyprawy po wędki i tajne miejsca.
const TAJNE = STREFY.length; // od tego numeru łowiska są ukryte
// bon: premie miejsca; godz: stała pora; pog: stała pogoda
[
  { n: 'Zatoka Szeptu', baza: 90, dno: 250, woda: ['#e79aa0', '#4a4478'], piach: '#c9a3a8', gory: '#a881a6', fl: 0, nieb: '#ffc2b0', godz: 18.6, pog: 'slonce', bon: { spok: .3, szcz: .3 }, opis: 'Woda stoi tu w miejscu, a ryby pływają spokojniej.' },
  { n: 'Ogród Luster', baza: 600, dno: 300, woda: ['#8fd3d8', '#4b5fa8'], piach: '#dfe8f2', gory: '#9fb8d0', fl: 3, nieb: '#d8f0ff', godz: 11, pog: 'chmury', bon: { mut: 3 }, opis: 'Odbicia mieszają się z rybami: mutacje trzy razy częściej.' },
  { n: 'Grota Świetlików', baza: 3000, dno: 330, woda: ['#2a6b62', '#0c1f33'], piach: '#2f4a44', gory: '#1f3f48', fl: 2, nieb: '#123040', godz: 23, pog: 'slonce', bon: { szcz: 1 }, opis: 'Wieczna noc i dużo szczęścia.' },
  { n: 'Zatopiona Biblioteka', baza: 9000, dno: 360, woda: ['#b08a4a', '#3a2a4a'], piach: '#8a6a4a', gory: '#8f7a78', fl: 2, nieb: '#ffd9a0', godz: 16.5, pog: 'mgla', bon: { xp: 2, tempo: 1.4 }, opis: 'Podwójne doświadczenie i szybkie brania.' },
].forEach((s, i) => { s.od = 30000 + i * 3500; s.do = s.od + 3000; STREFY.push(s); });
[['Cicha Kładka', 'wierzba'], ['Wyspa Odbić', 'lustro'], ['Próchno', 'swietlik'], ['Czytelnia', 'ksiazki']].forEach(([n, typ], i) => WYSPY.push(nowaWyspa(n, 30000 + i * 3500, typ, ['skup', 'sklep', 'mistrz'])));
STACJE.mistrz = { n: 'Mistrz wypraw', kto: 'sowa', e: 'Porozmawiaj o wyprawach' };

const KG3 = { 0: [1, 20], 1: [4, 60], 2: [20, 300], 4: [300, 3000], 6: [50, 900] };
[
  [0,0,'Szeptka','ryba',18,['#f0b0b8','#fff0ec','#b06a88'],'luski',0,'Mówi tylko „ciii”.'], [0,1,'Drzemlik','kula',23,['#a890d0','#efe6ff','#6f5a9f'],'kropki',0,'Złowiony, śpi dalej.'], [0,2,'Nenufarek','plaszczka',21,['#7fb88a','#ffe0ea','#e87fa0'],'kropki',0,'Kwitnie na grzbiecie.'], [0,4,'Matka Ciszy','rekin',19,['#c87f98','#fff0f0','#ffd890'],'pasy',0,'Przy niej milkną nawet czaple.'], [0,6,'Ostatni Szept','wegorz',13,['#fff0e0','#ffc0d0','#a070d0'],'pasy',0,'Zna twoje imię.'],
  [1,0,'Odbitka','ryba',21,['#a8c8e0','#ffffff','#6f98c0'],'pas1',0,'Pływa od lewej do prawej i na odwrót.'], [1,1,'Szkiełko','meduza',20,['#d0f0ff','#ffffff','#a0c0f0'],'',0,'Nie ruszać brudną łapą.'], [1,2,'Bliźniak','miecz',17,['#7fa8e0','#f0f8ff','#e08fc0'],'pasy',0,'Drugi stoi za tobą.'], [1,4,'Narcyz','ryba',28,['#f0d870','#fffbe0','#6fb8d8'],'luski',0,'Dał się złapać, bo pozował.'], [1,6,'Twoje Odbicie','ryba',25,['#7b5033','#d9b48a','#ff6a4d'],'',0,'Ma twoją czapkę.'],
  [2,0,'Iskierek','ryba',16,['#3f7f70','#d8ff9f','#f0ff6f'],'kropki',0,'Mruga alfabetem Morse’a.'], [2,1,'Próchniak','krab',18,['#6f5a3f','#b8d870','#3f3020'],'',0,'Mieszka w pniu i płaci czynsz.'], [2,2,'Lampionek','latarnia',25,['#2f5f6f','#7fc0a8','#e8ff7f'],'',0,'Odprowadza zgubionych.'], [2,4,'Król Świetlików','meduza',25,['#c8e84f','#fbffe0','#5fa84f'],'',0,'Dwór lata za nim.'], [2,6,'Kawałek Świtu','ryba',27,['#ffb060','#fff5d0','#ff6f8f'],'luski',0,'Jedyny świt, jaki widziała ta grota.'],
  [3,0,'Zakładka','wegorz',7,['#c8503f','#ffd8a0','#7f2f2f'],'pasy',0,'Zawsze wie, gdzie skończyłeś.'], [3,1,'Mól Morski','plaszczka',20,['#a88f6f','#f0e0c0','#6f5a40'],'kropki',0,'Przeczytał i zjadł wszystko.'], [3,2,'Kałamarz','kalmar',15,['#2f3f7f','#c0c8e8','#141c40'],'',0,'Robi kleksy na marginesach.'], [3,4,'Bibliotekarka','rekin',18,['#7f6a8f','#f5e8d8','#ffd070'],'blizny',0,'Uprasza się o ciszę.'], [3,6,'Nienapisany Rozdział','plaszczka',25,['#fff8e8','#ffffff','#c89f5f'],'pasy',0,'Będzie o tobie.'],
].forEach(([m, r, n, s, h, c, p, w, d]) => { const q = { id: 'm' + m + r, n, z: TAJNE + m, r, kg: KG3[r], s, h, c, p, w, d }; RYBY.push(q); RYBA[q.id] = q; });
OSIAGNIECIA.find(o => o[0] === 'atlas')[2][4] = RYBY.length;

Object.assign(PASYWY, {
  brokat: ['Brokatowy deszcz', v => `${v}% szans, że ryba bez mutacji stanie się Tęczowa`],
  cisza:  ['Cisza', v => `ryba w polu uspokaja się o ${v}% na sekundę`],
  magnes: ['Magnes', v => `pole samo podąża za rybą z siłą ${v}`],
  cios:   ['Ostatni cios', v => `hol kończy się już przy ${v}%`],
  echo:   ['Echo', v => `po rybie rzadkiej lub lepszej następna ma +${v} szczęścia`],
});
// numery 100–109, nie zmieniać kolejności (są w zapisach)
wyj('Szept Trzciny', null, [], [.8, 1.5, .08, .3, 250], '#e8c890', [['cisza', 12]], '', 'Szumi tylko wtedy, gdy nikt nie słucha.');
wyj('Gala Syreny', null, [], [2.6, 2.1, .12, .42, 15000], '#ff8fd8', [['brokat', 25], ['cena', 20]], 'tecza', 'Brokat zostaje na łapach przez tydzień.');
wyj('Lustrzana Para', null, [], [1.6, 1.8, .1, .34, 2500], '#c8e8f8', [['podwoj', 25], ['echo', 1]], 'lod', 'Jedna łowi, druga udaje.');
wyj('Lampion', null, [], [2.4, 2, .115, .42, 10000], '#e0ff6f', [['noc', 1.5], ['magnes', '0,5']], 'gwiazdy', 'Świetliki pracują na zmiany.');
wyj('Pióro Bibliotekarki', null, [], [3.3, 2.5, .14, .5, 40000], '#ffd890', [['xp', 120], ['cios', 85]], 'gwiazdy', 'Stawia kropkę, zanim skończysz zdanie.');
wyj('Gromowładna', null, [], [1.8, 2, .1, .32, 4000], '#ffe23f', [['dzgn', 7], ['sztorm', 1.5]], 'ogien', 'Nie używać w wannie.');
wyj('Sanki Babci', null, [], [1.5, 1.7, .105, .42, 3000], '#ff6a5a', [['mroz', 1.4], ['magnes', '0,3']], 'lod', 'Pachną piernikiem i dzieciństwem.');
wyj('Bosak Giganta', null, [], [2.2, 1.8, .115, .5, 60000], '#a8785a', [['olbrzym', 20], ['start', 12]], '', 'Dla wydry to raczej maszt.');
wyj('Paleta Mistrza', null, [], [2.9, 2.1, .125, .45, 20000], '#7fe0c0', [['mut', 3.5], ['brokat', 10]], 'tecza', 'Każda ryba to nowy obraz.');
wyj('Niedopowiedziana', null, [], [5.4, 3, .19, .68, 99999], '#ffffff', [['cisza', 20], ['echo', 2], ['cios', 80]], 'tecza', 'Legenda, której ostatnie zdanie łowisz ty.');
WEDKI.slice(100).forEach(w => w.pas.forEach(p => { if (typeof p[1] === 'string') p[1] = +p[1].replace(',', '.'); }));
[['Zimowa Panna', 9], ['Serce Wulkanu', 10], ['Brokatowa Diwa', 11], ['Kwarcowy Smyczek', 12]].forEach(([n, i]) => WEDKI.find(w => w.n === n).gdzie.push(i));

// po: potrzebne dotarcie na łowisko; otw: ten krok po ukończeniu odkrywa tajne miejsce; daj: opłata w monetach
const WYPRAWY = [
  { id: 'cisza', n: 'Tam, gdzie woda śpi', kto: 'Sowa', po: 0, w: 100, kroki: [
    { tx: 'Słyszysz? No właśnie. Najpierw naucz się łowić, gdy inni śpią.', t: 'noc', cel: 4 }, { tx: 'Teraz bez nerwów. Trzy hole, w których ryba ani razu nie ucieknie z pola.', t: 'czysto', cel: 3, otw: 9 }, { tx: 'Droga do Zatoki Szeptu jest otwarta. Znajdziesz ją na mapie. Posiedź tam chwilę.', t: 'strefa', z: 9, cel: 8 }] },
  { id: 'grom', n: 'Polowanie na pioruny', kto: 'Bóbr', po: 1, w: 105, kroki: [
    { tx: 'Potrzebuję ryb złowionych w deszczu albo burzy. Tylko wtedy mają dość prądu.', t: 'mokro', cel: 6 }, { tx: 'Miedź sama się nie kupi.', t: 'daj', cel: 4000 }, { tx: 'Zacinaj szybko jak piorun, zaraz po wykrzykniku.', t: 'szybko', cel: 12 }] },
  { id: 'lustra', n: 'Druga strona wody', kto: 'Czapla', po: 2, w: 102, kroki: [
    { tx: 'Widziałam rybę, która miała cudzy kolor. Złap kilka takich.', t: 'mut', cel: 5 }, { tx: 'Lustra lubią to, co rzadkie.', t: 'rzad', r: 2, cel: 8, otw: 10 }, { tx: 'Ogród Luster czeka na mapie. Nie patrz sobie za długo w oczy.', t: 'strefa', z: 10, cel: 12 }] },
  { id: 'sanki', n: 'Zimowy kurier', kto: 'Żółw', po: 3, w: 106, kroki: [
    { tx: 'Babcia z Wielkiej Kry czeka na rybę. Dużo ryb.', t: 'strefa', z: 3, cel: 15 }, { tx: 'I na czynsz.', t: 'daj', cel: 15000 }, { tx: 'Wieź ostrożnie. Hol bez jednego błędu, dziesięć razy.', t: 'czysto', cel: 10 }] },
  { id: 'swiatlo', n: 'Światło w próchnie', kto: 'Sowa', po: 4, w: 103, kroki: [
    { tx: 'Świetliki uciekły z lampy. Szukaj nocą.', t: 'noc', cel: 20 }, { tx: 'Przynieś im coś epickiego na przeprosiny.', t: 'rzad', r: 3, cel: 5, otw: 11 }, { tx: 'Grota Świetlików jest na mapie. Tam zawsze jest noc.', t: 'strefa', z: 11, cel: 18 }] },
  { id: 'gigant', n: 'Większa niż pomost', kto: 'Bóbr', po: 4, w: 107, kroki: [
    { tx: 'Mówią, że olbrzymów nie ma. Udowodnij, że są.', t: 'olb', cel: 5 }, { tx: 'Hak robię z kotwicy. Kotwice kosztują.', t: 'daj', cel: 60000 }, { tx: 'Jeszcze kilka, żeby nikt nie mówił o przypadku.', t: 'olb', cel: 8 }] },
  { id: 'gala', n: 'Gala na dnie morza', kto: 'Czapla', po: 5, w: 101, kroki: [
    { tx: 'Syrena zaprasza na bal. Wpuszczają tylko z kolorem.', t: 'mut', cel: 15 }, { tx: 'Suknia z brokatu. Nie pytaj o cenę. Dobrze, zapytaj.', t: 'daj', cel: 250000 }, { tx: 'Taniec bez pomyłki, piętnaście kroków.', t: 'czysto', cel: 15 }, { tx: 'I jedna legenda na wielkie wejście.', t: 'rzad', r: 4, cel: 1 }] },
  { id: 'paleta', n: 'Kolor w każdym calu', kto: 'Żółw', po: 6, w: 108, kroki: [
    { tx: 'Maluję morze, ale skończyły mi się farby.', t: 'mut', cel: 25 }, { tx: 'Ametysty na fiolet.', t: 'strefa', z: 6, cel: 25 }, { tx: 'I legendarny połysk.', t: 'rzad', r: 4, cel: 4 }] },
  { id: 'ksiega', n: 'Książka, która tonie', kto: 'Czapla', po: 7, w: 104, kroki: [
    { tx: 'Mój atlas ma puste strony. Pomóż.', t: 'atlas', cel: 50 }, { tx: 'Drukarz żąda zaliczki.', t: 'daj', cel: 1500000, otw: 12 }, { tx: 'Biblioteka jest na mapie. Oddaj, co przeczytasz.', t: 'strefa', z: 12, cel: 25 }] },
  { id: 'koniec', n: 'Zdanie bez kropki', kto: 'Kapitan', po: 8, w: 109, kroki: [
    { tx: 'Chcesz mojej legendy? To zostań nią.', t: 'rzad', r: 5, cel: 5 }, { tx: 'Sto czystych holi. Policzę.', t: 'czysto', cel: 100 }, { tx: 'I jedna ryba, o której nikt ci nie uwierzy.', t: 'rzad', r: 6, cel: 1 }] },
];

// Diamentowa Rewia (numer 110): pokaz konfetti i mutacja tylko z tej wędki
PASYWY.rewia = ['Wielki pokaz', v => `co 3 sekundy w polu (pierwszy raz po 1,5) wybucha konfetti: +${v}% postępu i ryba ogłuszona na 1 s`];
PASYWY.cekin = ['Cekiny', v => `${v}% szans na Cekinową mutację ×12, dostępną tylko z tą wędką`];
MUTACJE.cekin = { n: 'Cekinowa', x: 12, waga: 0, c: ['#ff5fc8', '#fff2a8', '#7ff0ff'], tylko: 'Tylko z wędką Diamentowa Rewia' };
wyj('Diamentowa Rewia', 900000, [5], [2.3, 2, .115, .43, 25000], '#ff5fc8', [['rewia', 8], ['cekin', 20]], 'tecza', 'Światła, brokat, akcja! Ryby same proszą o autograf.');
