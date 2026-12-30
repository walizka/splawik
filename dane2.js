'use strict';
// Aktualizacja 2: dokłada zawartość do tabel z dane.js.
const KONIEC = 27000;

// fl: jaka roślinność dna, nieb: zabarwienie nieba
STREFY.push(
  { n: 'Kryształowa Laguna', od: 18000, do: 21000, baza: 2200,  dno: 300, woda: ['#b45fb8', '#43235f'], piach: '#d9a8d6', gory: '#a77cc0', fl: 3, nieb: '#f3a6d8' },
  { n: 'Grzybowe Mokradła',  od: 21000, do: 24000, baza: 6000,  dno: 260, woda: ['#5f9e4a', '#1d3f2c'], piach: '#7b6a3f', gory: '#6d8a52', fl: 0, nieb: '#d6e08a' },
  { n: 'Gwiezdny Ocean',     od: 24000, do: 27000, baza: 18000, dno: 700, woda: ['#3f3aa0', '#0c0b33'], piach: '#2a2760', gory: '#6a5fc0', fl: 3, nieb: '#4a3aa8' },
);
const nowaWyspa = (n, od, typ, st) => ({ n, p0: od + 380, x0: od + 620, x1: od + 1480, p1: od + 1720, typ, st: st.map((q, i) => [q, od + 800 + i * 255]) });
WYSPY.push(
  nowaWyspa('Ostatnia Latarnia', 15400, 'skala', ['skup', 'sklep', 'lodzie']),
  nowaWyspa('Wyspa Ametyst', 18000, 'krysztal', ['skup', 'sklep', 'oltarz']),
  nowaWyspa('Wyspa Kapelusz', 21000, 'grzyb', ['skup', 'sklep', 'lodzie']),
  nowaWyspa('Port Kometa', 24000, 'gwiazda', ['skup', 'sklep', 'oltarz']),
);
Object.assign(WARUNKI, { meteory: 'w deszczu meteorów', tecza: 'pod tęczą', snieg: 'gdy pada śnieg' });
Object.assign(POGODY, {
  snieg:   { n: 'Śnieg',          waga: 9, szcz: .15, tempo: 1 },
  tecza:   { n: 'Tęcza',          waga: 7, szcz: .5,  tempo: 1.2 },
  meteory: { n: 'Deszcz meteorów', waga: 5, szcz: .8, tempo: 1.1 },
  zlota:   { n: 'Złota godzina',  waga: 6, szcz: .2,  tempo: 1.1, cena: 1.5 },
});
RZADKOSCI.push({ n: 'Sekretna', k: '#ffffff', waga: .02, mnoz: 600, trud: 1, xp: 2000 });

const KG2 = [[2, 30], [8, 90], [40, 400], [200, 1800], [900, 6000], [3000, 16000]];
[
  ['ametka','Ametka',6,0,'ryba',20,['#a866d6','#f3d9ff','#6d2fa0'],'luski',0,'Stuka o siebie jak kieliszki.'],
  ['szklarz','Krab Szklarz',6,0,'krab',18,['#f08bc0','#ffe3f2','#a8407c'],'',0,'Wstawia szyby w muszlach.'],
  ['pryzmat','Pryzmatek',6,1,'kula',23,['#7fd9e8','#ffffff','#f07fd0'],'pas1',0,'Rozszczepia światło i uwagę.'],
  ['lustrzanka','Lustrzanka',6,2,'plaszczka',21,['#cfe0f2','#ffffff','#9fb4d9'],'',0,'Widzisz w niej siebie z rybą.'],
  ['igielnik','Kwarcowy Igielnik',6,3,'miecz',15,['#d08cf0','#fff0ff','#7a3fb0'],'pasy','dzien','Zaszył niejedną sieć.'],
  ['harfa','Rekin Harfiarz',6,4,'rekin',19,['#8f6fe0','#f5e8ff','#ffd1f0'],'pasy','tecza','Gra na wodorostach.'],
  ['diadem','Królowa Diadem',6,5,'ryba',29,['#ff8fd8','#fff6d8','#ffd24f'],'pasy','noc','Kłania się tylko przypływowi.'],
  ['blotnik','Błotniak',7,0,'wegorz',12,['#6b5a34','#b8a366','#40351c'],'',0,'Czysty był raz, przez pomyłkę.'],
  ['pieczarz','Pieczarek',7,0,'meduza',22,['#e0c9a0','#fff5dc','#a8743f'],'',0,'Połowa wędkarzy pyta o przepis.'],
  ['zabor','Żaboryb',7,1,'kula',25,['#7fb843','#e8f5a8','#3f6b1f'],'kropki','deszcz','Kumka bąbelkami.'],
  ['mszak','Mszak Leniwy',7,2,'ryba',27,['#4f7f3a','#c3d98a','#2f4f22'],'luski',0,'Nie ruszył się od wiosny.'],
  ['zarodnik','Świecący Zarodnik',7,3,'latarnia',25,['#4a5f3a','#a8d070','#c8ff5a'],'','noc','Jego lampka kiełkuje.'],
  ['muchomor','Muchomorski',7,4,'kalmar',17,['#e0402f','#fff3e0','#ffffff'],'kropki','deszcz','Kapelusz zdejmuje tylko przed babcią.'],
  ['prababka','Prababka Bagien',7,5,'wegorz',16,['#3f5a2a','#d8e87a','#ffcf4f'],'pasy','mgla','Pamięta bagno jako ogródek.'],
  ['pylek','Pyłek Gwiezdny',8,0,'ryba',15,['#8f8af0','#f0efff','#fff3a0'],'kropki',0,'Spełnia bardzo małe życzenia.'],
  ['orbitka','Orbitka',8,0,'kula',20,['#4f6fe0','#cfe0ff','#ffd27a'],'pas1',0,'Krąży wokół haczyka.'],
  ['mglawica','Mgławica',8,1,'meduza',23,['#e070c8','#ffe0ff','#7fa0ff'],'',0,'Z bliska jest głównie kolorem.'],
  ['ksiezycowa','Płaszczka Nów',8,2,'plaszczka',23,['#2a2f6f','#8f9be8','#ffffff'],'kropki','noc','Raz w miesiącu znika.'],
  ['kometa','Kometnik',8,3,'miecz',17,['#5fd0ff','#ffffff','#ffb04f'],'luski',0,'Wraca co siedemdziesiąt sześć lat.'],
  ['pozeracz','Pożeracz Orbit',8,4,'rekin',21,['#241f5a','#8a7fe0','#ff7fc8'],'kropki','meteory','Zjadł jeden księżyc. Nikt nie zauważył.'],
  ['wszech','Wszechryba',8,5,'ryba',30,['#1b1850','#ff9fe0','#8dfff0'],'kropki','noc','Możliwe, że w niej mieszkamy.'],
].forEach(a => RYBY.push({ id: a[0], n: a[1], z: a[2], r: a[3], kg: KG2[a[3]], s: a[4], h: a[5], c: a[6], p: a[7], w: a[8], d: a[9] }));
// po jednej sekretnej rybie na łowisko
[
  ['s0','Zaginiony Kalosz','kula',18,['#2f6f73','#7fc0b8','#1f4a4f'],'','deszcz','Lewy. Prawy podobno jest w Czarnej Głębi.'],
  ['s1','Syrenek','ryba',18,['#ff9fb8','#ffe8d0','#3fc0b0'],'luski','tecza','Śpiewa fałszywie, ale z sercem.'],
  ['s2','Latający Holender Junior','rekin',17,['#8fd0c0','#e8fff8','#4f8f80'],'blizny','mgla','Tata nie pozwala mu pływać po zmroku.'],
  ['s3','Bałwanek','kula',26,['#e8f5ff','#ffffff','#ff9f4f'],'kropki','snieg','Topi się ze wstydu.'],
  ['s4','Smok Kieszonkowy','wegorz',14,['#d8402f','#ffd070','#8f1f1f'],'pasy','burza','Zapala świeczki na torcie.'],
  ['s5','Prawy Kalosz','kula',18,['#3f3f6f','#9f9fd8','#22224a'],'','noc','Teraz masz komplet.'],
  ['s6','Żywy Klejnot','plaszczka',24,['#ff6fc0','#fff0fa','#7fe8ff'],'luski','zlota','Jubiler zemdlał.'],
  ['s7','Król Kapeluszy','meduza',27,['#d8402f','#fff5e0','#ffffff'],'','tecza','Rządzi bagnem i modą.'],
  ['s8','Ryba, Która Wymyśliła Wodę','ryba',28,['#ffffff','#fff0b0','#7fe8ff'],'pasy','meteory','Prosi o tantiemy.'],
].forEach((a, z) => RYBY.push({ id: a[0], n: a[1], z, r: 6, kg: [5 + z * 40, 20 + z * 400], s: a[2], h: a[3], c: a[4], p: a[5], w: a[6], d: a[7] }));
WARUNKI.zlota = 'w złotej godzinie';
RYBY.forEach(r => { RYBA[r.id] = r; });

[
  ['mietowa','Miętowa',2,50,'#7fe8c0','#f0fff8','#3fb088'], ['lawendowa','Lawendowa',2,50,'#b8a0f0','#f5f0ff','#7f60c8'],
  ['miedziana','Miedziana',3,30,'#c8703f','#ffd0a8','#7f3f1f'], ['neonowa','Neonowa',4,16,'#2fff8f','#f0ff5f','#ff3fc0'],
  ['czekolada','Czekoladowa',4,16,'#5f3420','#d8a878','#fff0d8'], ['szmaragd','Szmaragdowa',5,12,'#1fa860','#b8ffd0','#0f6038'],
  ['rubin','Rubinowa',6,10,'#d81f4f','#ffc0d0','#80102f'], ['szafir','Szafirowa',7,8,'#1f5fd8','#c0d8ff','#102f80'],
  ['sniezna','Śnieżna',6,30,'#eef8ff','#ffffff','#9fd0f0','snieg'], ['teczowa','Tęczowa',9,26,'#ff6f8f','#fff06f','#4fc0ff','tecza'],
  ['zlota','Złota',8,28,'#ffc81f','#fff5b0','#c8860f','zlota'], ['meteor','Meteorytowa',12,24,'#4f3f5f','#ff8f3f','#ffe07f','meteory'],
  ['bagienna','Bagienna',5,14,'#5f7f2f','#d8e88f','#2f4f1f','deszcz'], ['cienista','Cienista',8,8,'#1f1f2f','#5f5f7f','#a07fff','noc'],
  ['sloneczna','Słoneczna',8,8,'#ff9f1f','#fff8c0','#ff5f3f','dzien'], ['krysztal','Kryształowa',10,5,'#a8f0ff','#ffffff','#e0a0ff'],
  ['galaktyka','Galaktyczna',15,3,'#3f1f8f','#ff9fe8','#7fffff'], ['pusta','Pustkowa',20,1.6,'#0a0a14','#3a2f5f','#ff4f8f'],
  ['boska','Niebiańska',35,.6,'#fff5d0','#ffffff','#ffc84f'],
].forEach(([k, n, x, waga, a, b, d, w]) => { MUTACJE[k] = { n, x, waga, c: [a, b, d], w }; });

// ---------- pasywy ----------
const PASYWY = {
  podwoj:  ['Podwójny połów', v => `${v}% szans na drugą taką samą rybę`],
  mut:     ['Odmieniec', v => `mutacje ${v}× częściej`],
  cena:    ['Targowanie', v => `ryby warte ${v}% więcej`],
  xp:      ['Mądrość', v => `${v}% więcej doświadczenia`],
  noc:     ['Nocny łowca', v => `+${v} szczęścia nocą`],
  dzien:   ['Słoneczny zew', v => `+${v} szczęścia za dnia`],
  sztorm:  ['Sztormiak', v => `+${v} szczęścia w deszczu i burzy`],
  ladunek: ['Ładunek', v => `co ${v}. ryba ma pewną mutację`],
  ratunek: ['Druga szansa', v => `raz na hol wraca do ${v}%, gdy ryba prawie ucieka`],
  start:   ['Mocne zacięcie', v => `hol zaczyna się o ${v}% dalej`],
  dzgn:    ['Szarpnięcie', v => `co 3 sekundy +${v}% postępu`],
  mroz:    ['Zamrożenie', v => `co 5 sekund ryba staje na ${v} s`],
  olbrzym: ['Wielkolud', v => `${v}% więcej szans na olbrzyma`],
  oszcz:   ['Oszczędny haczyk', v => `${v}% szans, że przynęta zostaje`],
  seria:   ['Dobra passa', v => `+${v} szczęścia za każdą rybę z rzędu, do 10`],
  skarb:   ['Poszukiwacz', v => `${v}% szans na skarb przy połowie`],
};
// 15 rodzin × 5 odmian = 75 wędek; pasyw rodziny rośnie z odmianą
const RODZINY = [
  ['Wierzby', '#8fae5a', 'oszcz', [15, 25, 35, 45, 60]], ['Mosiądzu', '#d8a83f', 'cena', [8, 14, 20, 28, 40]], ['Rosy', '#7fd8c8', 'dzien', [.2, .4, .6, .9, 1.3]],
  ['Sowy', '#8a78a8', 'noc', [.2, .4, .7, 1, 1.5]], ['Pioruna', '#ffe04f', 'dzgn', [3, 4, 5, 7, 9]], ['Bliźniąt', '#ff9fb0', 'podwoj', [6, 10, 15, 21, 30]],
  ['Mędrca', '#6f8fd8', 'xp', [15, 25, 40, 60, 100]], ['Szronu', '#b8e8ff', 'mroz', [.6, .8, 1, 1.3, 1.7]], ['Alchemika', '#b86fe0', 'mut', [1.4, 1.7, 2.1, 2.6, 3.3]],
  ['Olbrzyma', '#a8785a', 'olbrzym', [3, 5, 8, 12, 18]], ['Sztormu', '#4f7f9f', 'sztorm', [.3, .6, .9, 1.3, 1.9]], ['Pirata', '#c8503f', 'skarb', [5, 8, 11, 15, 20]],
  ['Bociana', '#f5f5ea', 'start', [5, 8, 11, 15, 20]], ['Koniczyny', '#4fb86a', 'seria', [.03, .05, .07, .1, .14]], ['Feniksa', '#ff7a3f', 'ratunek', [15, 20, 25, 32, 40]],
];
const ODMIANY = ['Kij', 'Bat', 'Hak', 'Promień', 'Berło'];
const zaokr = v => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
ODMIANY.forEach((o, i) => RODZINY.forEach(([kogo, k, p, moce], j) => {
  const r = i * 15 + j, u = r / 74, q = (j * 7 % 5 - 2) / 10;
  WEDKI.push({ n: o + ' ' + kogo, cena: zaokr(400 * Math.pow(2e5, u)), gdzie: [Math.floor(r / 75 * 9)], szcz: +(.2 + u * 3.6 + q * u).toFixed(2), tempo: +(1.1 + u * 1.5 - q * .4).toFixed(2), kontr: +(.02 + u * .13).toFixed(3), spok: +(.04 + u * .5).toFixed(2), kg: zaokr(20 * Math.pow(2000, u)), k, pas: [[p, moce[i]]], d: 'Rodzina: ' + kogo + '.' });
}));
// 16 wyjątkowych; fx: tecza, gwiazdy, ogien, lod
const wyj = (n, cena, gdzie, s, k, pas, fx, d) => WEDKI.push({ n, cena, gdzie, szcz: s[0], tempo: s[1], kontr: s[2], spok: s[3], kg: s[4], k, pas, fx, d, wyj: true });
wyj('Brokatowa Diwa', 750000, [5], [2.8, 2, .13, .45, 20000], '#ff8fd8', [['mut', 3], ['cena', 25]], 'tecza', 'Wchodzi na pomost jak na scenę.');
wyj('Kołysanka Gwiazd', 6000000, [8], [3.8, 2.3, .15, .6, 40000], '#9fb8ff', [['mroz', 1.5], ['noc', 1.2]], 'gwiazdy', 'Podczas holu gra melodię, przy której ryby ziewają.');
wyj('Kwarcowy Smyczek', 1600000, [6], [3, 2.2, .14, .5, 25000], '#e8b0ff', [['seria', .1], ['xp', 50]], 'gwiazdy', 'Stroi się o świcie.');
wyj('Grzybiarz', 3200000, [7], [3.2, 2.4, .13, .5, 30000], '#d8503f', [['podwoj', 25], ['oszcz', 50]], '', 'Po deszczu odrasta.');
wyj('Serce Wulkanu', 160000, [4], [1.9, 1.9, .11, .4, 6000], '#ff6a2f', [['dzgn', 6], ['ratunek', 25]], 'ogien', 'Nie odkładać na drewno.');
wyj('Zimowa Panna', 55000, [3], [1.3, 1.6, .1, .4, 1800], '#d8f5ff', [['mroz', 1.2]], 'lod', 'Ma chłodne dłonie i dobre serce.');
wyj('Bankier', 25000000, [8], [3.4, 2.2, .14, .5, 50000], '#ffd23f', [['cena', 70], ['skarb', 15]], '', 'Pobiera prowizję w płotkach.');
wyj('Koniec Tęczy', 60000000, [8], [4.6, 2.7, .17, .62, 99999], '#ff8fd8', [['mut', 4], ['ladunek', 5], ['podwoj', 20]], 'tecza', 'Garnek złota sprzedawany osobno.');
// nagrody z fabuły i kolekcji
wyj('Prezent od Czapli', null, [], [.4, 1.4, .05, .1, 60], '#7f97a8', [['cena', 15]], '', 'Zapakowany w gazetę z zeszłego roku.');
wyj('Klucz do Rafy', null, [], [.9, 1.6, .075, .2, 300], '#3fd0c0', [['start', 10], ['dzien', .5]], '', 'Otwiera muszle i rozmowy.');
wyj('Latarnia Umarłych Mórz', null, [], [1.4, 1.8, .09, .3, 1500], '#8dfff0', [['noc', 1], ['ratunek', 25]], 'gwiazdy', 'Świeci tam, gdzie nie ma brzegu.');
wyj('Kieł Żaru', null, [], [2.2, 2, .12, .42, 8000], '#ff5f2f', [['dzgn', 7], ['olbrzym', 10]], 'ogien', 'Wciąż lekko dymi.');
wyj('Szept Czarnej Głębi', null, [], [3, 2.2, .14, .55, 35000], '#5f5fd8', [['ladunek', 7], ['mroz', 1.2]], 'gwiazdy', 'Odpowiada, zanim zapytasz.');
wyj('Słowo Kapitana', null, [], [5, 2.8, .18, .65, 99999], '#fff1d2', [['podwoj', 30], ['ratunek', 45], ['cena', 40]], 'tecza', 'Na koniec opowieści.');
wyj('Tysiąc Barw', null, [], [4.2, 2.5, .16, .6, 99999], '#ff8fd8', [['mut', 5]], 'tecza', 'Za odkrycie wszystkich mutacji.');
wyj('Wędka z Wędek', null, [], [4, 3, .16, .6, 99999], '#b8905f', [['skarb', 20], ['xp', 100], ['oszcz', 60]], '', 'Za zebranie 60 wędek. Wszystkie naraz.');

LODZIE.forEach((l, i) => { l.typ = i; });
LODZIE.push(
  { n: 'Biała Dama',      cena: 400000,   v: 1000, k: '#ffffff', k2: '#3f7fd8', typ: 1, d: 'Prosi, by wycierać łapy.' },
  { n: 'Gruba Helga',     cena: 2500000,  v: 1200, k: '#8f3f5f', k2: '#ffb0c8', typ: 2, d: 'Rozpycha fale łokciami.' },
  { n: 'Kometa',          cena: 15000000, v: 1500, k: '#3f3aa0', k2: '#8dfff0', typ: 3, fx: '#8dfff0', d: 'Hamuje dzień wcześniej.' },
  { n: 'Kaczuszka',       cena: 60000,    v: 700,  k: '#ffd23f', k2: '#ff9f3f', typ: 0, glowa: 'kaczka', lim: 1, d: 'Kwacze na zakrętach.' },
  { n: 'Smocza Łódź',     cena: 600000,   v: 1100, k: '#c8302f', k2: '#ffd23f', typ: 1, glowa: 'smok', fx: '#ff8f3f', lim: 1, d: 'Kicha iskrami.' },
  { n: 'Lodowe Sanie',    cena: 250000,   v: 900,  k: '#a8e0f8', k2: '#ffffff', typ: 0, glowa: 'smok', fx: '#e8faff', lim: 1, d: 'Topnieją tylko z zachwytu.' },
  { n: 'Tęczowy Ekspres', cena: 5000000,  v: 1400, k: '#ff8fd8', k2: '#fff06f', typ: 2, fx: 'tecza', lim: 1, d: 'Zostawia za sobą siedem kolorów.' },
  { n: 'Złota Kaczka',    cena: 30000000, v: 1700, k: '#ffb81f', k2: '#fff5b0', typ: 3, glowa: 'kaczka', fx: '#ffd23f', lim: 1, d: 'Legenda warszawska na wodzie.' },
);

// t: n = dowolne ryby, strefa, rzad, mut, atlas, plyn; w = numer wędki w nagrodę
const W0 = 84;
const FABULA = [
  { n: 'Pierwszy plusk', kto: 'Czapla', tx: 'Nowa wydra na pomoście? Pokaż, że umiesz trzymać kij.', t: 'n', cel: 5, nag: 80 },
  { n: 'Dług wdzięczności', kto: 'Czapla', tx: 'Złów coś porządnego, a dam ci prezent. Używany, ale z sercem.', t: 'rzad', r: 1, cel: 4, nag: 150, w: W0 + 8 },
  { n: 'Za falochron', kto: 'Żółw', tx: 'Łódź czeka na końcu pomostu. Na wschodzie są Ogrody Muszli.', t: 'plyn', z: 1, cel: 1, nag: 300 },
  { n: 'Zagubiony klucz', kto: 'Bóbr', tx: 'Któraś ryba z rafy połknęła mój klucz. Nie wiem która.', t: 'strefa', z: 1, cel: 12, nag: 700, w: W0 + 9 },
  { n: 'Dziwne kolory', kto: 'Sowa', tx: 'Ryby zmieniają barwy. Przynieś mi dowody.', t: 'mut', cel: 5, nag: 1500 },
  { n: 'Dzwon we mgle', kto: 'Sowa', tx: 'Ktoś dzwoni w Zamglonych Wodach. Łów, a może się pokaże.', t: 'strefa', z: 2, cel: 15, nag: 4000, w: W0 + 10 },
  { n: 'Atlas profesor Czapli', kto: 'Czapla', tx: 'Piszę książkę. Brakuje mi tylko ryb.', t: 'atlas', cel: 30, nag: 9000 },
  { n: 'Kuźnia pod dnem', kto: 'Bóbr', tx: 'Rak Kowal wykuje ci wędkę, jeśli udowodnisz odwagę w Wodach Żaru.', t: 'strefa', z: 4, cel: 20, nag: 25000, w: W0 + 11 },
  { n: 'Głos z dołu', kto: 'Sowa', tx: 'Czarna Głębia mówi. Złów tam wystarczająco dużo, żeby zrozumieć.', t: 'strefa', z: 5, cel: 25, nag: 90000, w: W0 + 12 },
  { n: 'Tam, gdzie rosną kapelusze', kto: 'Żółw', tx: 'Mój kuzyn mieszka na Wyspie Kapelusz. Pozdrów go.', t: 'plyn', z: 7, cel: 1, nag: 200000 },
  { n: 'Legendy istnieją', kto: 'Czapla', tx: 'Złów legendy. Albo coś jeszcze lepszego.', t: 'rzad', r: 4, cel: 10, nag: 600000 },
  { n: 'Ostatni rozdział', kto: 'Kapitan', tx: 'Na Gwiezdnym Oceanie nikt nie łowił dłużej niż ja. Pobij mnie.', t: 'strefa', z: 8, cel: 40, nag: 3000000, w: W0 + 13 },
];
const OSIAGNIECIA = [
  ['zlow', 'Złowione ryby', [10, 50, 200, 1000, 5000], s => s.zlowione], ['atlas', 'Gatunki w atlasie', [10, 25, 45, 60, RYBY.length], s => Object.keys(s.atlas).length],
  ['mut', 'Odkryte mutacje', [1, 5, 12, 18, Object.keys(MUTACJE).length], s => Object.keys(s.muty).length], ['wedki', 'Zebrane wędki', [3, 10, 25, 60, 100], s => s.wedki.length],
  ['lodzie', 'Zebrane łodzie', [2, 4, 7, 12], s => s.lodzie.length], ['poz', 'Poziom', [5, 15, 30, 60], s => s.poz],
];
