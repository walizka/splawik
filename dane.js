'use strict';
// Wszystkie dane gry. Chcesz dodać rybę albo wędkę? Dopisz wiersz tutaj.

const RZADKOSCI = [
  { n: 'Pospolita',    k: '#c9d3c6', waga: 100, mnoz: 1,   trud: .12, xp: 8 },
  { n: 'Niepospolita', k: '#7fd39a', waga: 45,  mnoz: 1.8, trud: .25, xp: 14 },
  { n: 'Rzadka',       k: '#6cbcf5', waga: 16,  mnoz: 4,   trud: .42, xp: 30 },
  { n: 'Epicka',       k: '#d59bf2', waga: 5,   mnoz: 10,  trud: .6,  xp: 70 },
  { n: 'Legendarna',   k: '#ffc83d', waga: 1.1, mnoz: 40,  trud: .78, xp: 200 },
  { n: 'Mityczna',     k: '#ff8068', waga: .22, mnoz: 150, trud: .95, xp: 600 },
];

// od/do: zakres na mapie, dno: głębokość, woda: kolor góry i dołu
const STREFY = [
  { n: 'Spokojna Zatoka',  od: -900,  do: 2800,  baza: 12,  dno: 270, woda: ['#2f9c9a', '#0f4c55'], piach: '#d9b678', gory: '#5b9a94' },
  { n: 'Ogrody Muszli',    od: 2800,  do: 6000,  baza: 28,  dno: 245, woda: ['#27b3b5', '#116273'], piach: '#f0c9a0', gory: '#7fb7a5' },
  { n: 'Zamglone Wody',    od: 6000,  do: 9200,  baza: 62,  dno: 340, woda: ['#5b8c8b', '#1f3d47'], piach: '#7d8272', gory: '#71918f' },
  { n: 'Lodowy Przesmyk',  od: 9200,  do: 12400, baza: 140, dno: 390, woda: ['#4ba6cf', '#123f69'], piach: '#b9d3df', gory: '#b5d3e2' },
  { n: 'Wody Żaru',        od: 12400, do: 15400, baza: 320, dno: 350, woda: ['#9b4a52', '#3a1830'], piach: '#4b3036', gory: '#7a4548' },
  { n: 'Czarna Głębia',    od: 15400, do: 18000, baza: 850, dno: 900, woda: ['#27436f', '#060a1c'], piach: '#161a2c', gory: '#3c4d70' },
];

// x0/x1: ląd, p0/p1: końce pomostów
const WYSPY = [
  { n: 'Przystań Rdest',  p0: null,  x0: -900,  x1: 860,   p1: 1180,  typ: 'trawa',
    st: [['skup', 180], ['sklep', 420], ['lodzie', 670]] },
  { n: 'Wyspa Muszla',    p0: 3180,  x0: 3420,  x1: 4180,  p1: 4420,  typ: 'piasek', st: [['skup', 3640], ['sklep', 3930]] },
  { n: 'Szary Kamień',    p0: 6380,  x0: 6620,  x1: 7480,  p1: 7720,  typ: 'skala',  st: [['skup', 6800], ['sklep', 7040], ['oltarz', 7300]] },
  { n: 'Wielka Kra',      p0: 9580,  x0: 9820,  x1: 10680, p1: 10920, typ: 'lod',    st: [['skup', 10000], ['sklep', 10240], ['lodzie', 10500]] },
  { n: 'Wyspa Popielna',  p0: 12780, x0: 13020, x1: 13880, p1: 14120, typ: 'lawa',   st: [['skup', 13200], ['sklep', 13440], ['oltarz', 13700]] },
];
const STACJE = {
  skup:   { n: 'Skup ryb',      kto: 'czapla', e: 'Sprzedaj ryby' },
  sklep:  { n: 'Wędki i przynęty', kto: 'bobr', e: 'Wejdź do sklepu' },
  lodzie: { n: 'Szkutnia',      kto: 'zolw',   e: 'Obejrzyj łodzie' },
  oltarz: { n: 'Kamień run',    kto: 'sowa',   e: 'Podejdź do kamienia' },
};

const WARUNKI = {
  noc: 'tylko nocą', dzien: 'tylko za dnia', deszcz: 'w deszczu lub burzy', mgla: 'we mgle', burza: 'w czasie burzy',
};

// [id, nazwa, strefa, rzadkość, kg od, kg do, kształt, wysokość, [grzbiet, brzuch, wzór], deseń, warunek, opis]
const RYBY = [
  ['ploc','Płoć',0,0,.2,1.2,'ryba',17,['#8fa7a8','#e8efe6','#d9604a'],'',0,'Pierwsza ryba każdej wydry.'],
  ['okon','Okoń',0,0,.3,2,'ryba',19,['#6f8f4e','#e9e3b0','#33472a'],'pasy',0,'Paski nosi także w niedzielę.'],
  ['leszcz','Leszcz',0,0,.8,4,'ryba',27,['#9a8555','#e6d6a3','#6f5d35'],'',0,'Płaski jak talerz, na którym kończy.'],
  ['karp','Karp Kluska',0,1,2,9,'ryba',25,['#b9782f','#f3cf82','#7f4e1b'],'luski',0,'Zjadł więcej kukurydzy niż cała wieś.'],
  ['szczupak','Szczupak',0,2,3,14,'miecz',13,['#5d7d45','#d8dfa6','#c7d47d'],'kropki','dzien','Uśmiecha się tylko do przynęty.'],
  ['sumik','Sum Wąsal',0,3,10,24,'wegorz',13,['#4e4a52','#9d95a0','#322f36'],'','noc','Wąsy zapuszcza od sześćdziesięciu lat.'],
  ['ksiezyk','Karaś Księżycowy',0,4,1,5,'ryba',26,['#e9e4c0','#fffbe4','#9fb6d9'],'luski','noc','Świeci na tyle mocno, że da się przy nim czytać.'],

  ['garbik','Garbik Cytrynka',1,0,.2,1.5,'ryba',24,['#f2c230','#fff0a6','#2d5b73'],'pas1',0,'Kwaśna mina, słodki charakter.'],
  ['papuzka','Papużka Rafowa',1,0,1,6,'ryba',22,['#2fb39b','#f6a5a0','#f2d14d'],'luski',0,'Powtarza każdy plusk.'],
  ['krab','Krab Kelner',1,1,.5,4,'krab',18,['#e8573c','#ffb58f','#a32f1c'],'',0,'Podaje rękę i nie oddaje.'],
  ['nadym','Nadymek',1,1,.5,5,'kula',25,['#d9a94f','#fff3cf','#7b5525'],'kropki',0,'Nie mów mu, że przesadza.'],
  ['plaszcz','Płaszczka Obrus',1,2,8,60,'plaszczka',22,['#7d6fa8','#d8cdec','#f0e6ff'],'kropki',0,'Nakrywa dno do kolacji.'],
  ['koralowy','Rogatek Korona',1,3,5,40,'ryba',28,['#ff7d66','#ffe0c2','#8c2446'],'pasy','dzien','Koronę ma wrośniętą na stałe.'],
  ['muszlak','Strażnik Perły',1,4,30,120,'zolwryba',26,['#5cc0b0','#fbe8f2','#f59ab5'],'luski','deszcz','Perłę trzyma pod językiem i dlatego milczy.'],

  ['szarak','Śledź Szarak',2,0,.5,3,'ryba',13,['#74868b','#dfe6e4','#4f5f63'],'',0,'We mgle znika na służbie.'],
  ['dorsz','Dorsz Dzwonnik',2,0,4,22,'ryba',19,['#8b8259','#e4dcb8','#5a5333'],'kropki',0,'Słychać go, zanim go widać.'],
  ['mglik','Meduza Mglik',2,1,1,14,'meduza',20,['#a9c9d1','#e7f5f5','#789fb0'],'',0,'Pół woda, pół plotka.'],
  ['latarn','Latarnik',2,2,6,40,'latarnia',28,['#566070','#8f9bab','#ffe07a'],'',0,'Zapala lampę o zmierzchu i gasi o świcie.'],
  ['wrakowy','Węgorz Wrakowy',2,2,10,70,'wegorz',8,['#5f6b45','#a9b27a','#38402a'],'','noc','Zna każdy bulaj po imieniu.'],
  ['duchos','Duchosum',2,3,40,180,'wegorz',14,['#b8d8d4','#f2fffb','#7fb0ab'],'','mgla','Podobno przepływa przez sieci.'],
  ['kapitan','Stary Kapitan',2,5,120,300,'rekin',18,['#4a5a63','#cfd8d6','#ffc83d'],'blizny','mgla','Zatopił trzy kutry i jedną latarnię.'],

  ['stynka','Stynka Szronka',3,0,.3,2,'ryba',12,['#9cc6dc','#f4fbff','#6b9dbb'],'',0,'Chrupie jeszcze przed smażeniem.'],
  ['halib','Halibut Pled',3,0,10,80,'plaszczka',17,['#7f8a86','#dfe6e0','#58625e'],'kropki',0,'Najcieplejsza kołdra na północy.'],
  ['lodowka','Lodówka Błękitna',3,1,5,45,'ryba',23,['#4f9ed1','#e6f6ff','#245f92'],'pas1',0,'W środku zawsze pali się światło.'],
  ['kaloszn','Kałamarnica Kalosz',3,1,8,90,'kalmar',14,['#d97b8e','#ffd9d6','#9c3f59'],'',0,'Osiem butów, dwa do pary.'],
  ['narwalek','Rybojednorożec',3,3,80,500,'miecz',20,['#8fa9c9','#f3f7fb','#5c7596'],'kropki','dzien','Róg służy głównie do lodu w szklance.'],
  ['bialyrek','Biały Milczek',3,3,200,800,'rekin',18,['#cfdde6','#ffffff','#8aa4b5'],'',0,'Nigdy nie mówi, że nadpływa.'],
  ['zorzak','Zorzopłetw',3,4,60,400,'ryba',24,['#4fe0b3','#e2fff4','#a17bf0'],'pasy','noc','Po nim na niebie zostaje smuga.'],

  ['weglik','Węglik',4,0,1,9,'ryba',20,['#4a3a40','#ff9e57','#ff6a3c'],'kropki',0,'Nie wymaga patelni.'],
  ['skorpen','Skorpena Iskra',4,0,3,25,'kula',22,['#c4472e','#ffc27a','#6d1f1a'],'pasy',0,'Dotknij raz, a zapamiętasz.'],
  ['rakmag','Rak Kowal',4,1,10,80,'krab',19,['#6d3440','#ff8c4a','#351a24'],'',0,'Słychać, jak kuje pod dnem.'],
  ['siarkus','Siarkuś',4,2,20,160,'meduza',22,['#f0b93a','#fff0a0','#c76a1c'],'',0,'Pachnie tak, jak się nazywa.'],
  ['magmur','Murena Lawowa',4,2,60,500,'wegorz',10,['#7b2430','#ff9b3d','#ffd257'],'pasy','noc','Zostawia po sobie ciepły prąd.'],
  ['popielec','Popielny Rekin',4,3,500,2400,'rekin',19,['#5a5258','#d8c7bd','#ff7a45'],'blizny',0,'Ząb ma na każdą okazję.'],
  ['feniks','Żaroptak Morski',4,5,300,3000,'miecz',22,['#ff7a2e','#fff0a8','#e52f4c'],'luski','burza','Złowiony raz, wraca z popiołu.'],

  ['atrament','Atramentówka',5,0,5,60,'kalmar',15,['#3b4a86','#9fb0e8','#1d2654'],'',0,'Pisze listy, których nikt nie czyta.'],
  ['zebacz','Zębacz Nocnik',5,0,20,240,'latarnia',26,['#3a3350','#73698f','#8dfff0'],'',0,'Lampka to jedyne, co w nim miłe.'],
  ['szklanka','Szklana Panna',5,1,4,90,'meduza',21,['#8fd0f0','#eefcff','#c89bf5'],'',0,'Widać przez nią jutro.'],
  ['gwiazdor','Gwiazdozbiór',5,2,200,1800,'plaszczka',24,['#26315f','#6377bd','#fff3b0'],'kropki','noc','Ma na grzbiecie mapę innego nieba.'],
  ['glebinow','Dzwon Głębinowy',5,3,900,6000,'kula',30,['#4c5d7d','#a9bddd','#22304c'],'pas1',0,'Bije dokładnie o północy.'],
  ['otchlan','Cichy Olbrzym',5,4,4000,15000,'rekin',21,['#1f2b4f','#7c8fc9','#7df0e0'],'kropki',0,'To nie wyspa. To on.'],
  ['matka','Pramatka Głębi',5,5,6000,19000,'wegorz',15,['#5a2f7d','#ffb7e3','#8dfff0'],'pasy','burza','Pamięta morze, kiedy było kałużą.'],
].map(a => ({ id: a[0], n: a[1], z: a[2], r: a[3], kg: [a[4], a[5]], s: a[6], h: a[7], c: a[8], p: a[9], w: a[10], d: a[11] }));
const RYBA = Object.fromEntries(RYBY.map(r => [r.id, r]));

const MUTACJE = {
  perla:   { n: 'Perłowa',    x: 2, waga: 60, c: ['#eadcf2', '#ffffff', '#f3b8d2'] },
  bursz:   { n: 'Bursztynowa',x: 3, waga: 28, c: ['#f09a1c', '#ffe08a', '#b85d08'] },
  widmo:   { n: 'Widmowa',    x: 4, waga: 14, c: ['#9ff5e4', '#e9fffb', '#5fc9ba'], a: .65 },
  gromowa: { n: 'Gromowa',    x: 5, waga: 30, c: ['#3f4fc0', '#dfe6ff', '#ffe23d'], w: 'burza' },
  zorza:   { n: 'Zorzowa',    x: 6, waga: 9,  c: ['#46e6a6', '#d9c2ff', '#ff7fd0'], w: 'noc' },
};

// szcz: szczęście, tempo: szybkość brań, kontr: większe pole holu, spok: uspokaja rybę, kg: udźwig
const WEDKI = [
  { n: 'Leszczynowy Kij',  cena: 0,      gdzie: [0], szcz: 0,   tempo: 1,    kontr: 0,    spok: 0,   kg: 12,    k: '#8a5a2e', d: 'Urwany z krzaka za domem.' },
  { n: 'Bambusówka',       cena: 220,    gdzie: [0], szcz: .15, tempo: 1.15, kontr: .025, spok: .05, kg: 30,    k: '#d1b04e', d: 'Lekka, giętka, uczciwa.' },
  { n: 'Szklana Mewa',     cena: 1100,   gdzie: [0, 1], szcz: .35, tempo: 1.3, kontr: .045, spok: .1, kg: 75,  k: '#dff4f2', d: 'Skrzeczy przy dużych rybach.' },
  { n: 'Koralowa Dama',    cena: 4200,   gdzie: [1], szcz: .65, tempo: 1.4,  kontr: .06,  spok: .16, kg: 190,   k: '#ff7f6e', d: 'Rośnie dalej, jeśli ją podlewać.' },
  { n: 'Szept Mgły',       cena: 13000,  gdzie: [2], szcz: .85, tempo: 1.95, kontr: .06,  spok: .22, kg: 420,   k: '#a7c4c7', d: 'Ryby same podpływają zapytać, co mówiła.' },
  { n: 'Długi Sopel',      cena: 36000,  gdzie: [3], szcz: 1.15,tempo: 1.65, kontr: .095, spok: .36, kg: 1200,  k: '#7fd0f2', d: 'Studzi nawet najgorszy temperament.' },
  { n: 'Pogrzebacz',       cena: 105000, gdzie: [4], szcz: 1.7, tempo: 1.85, kontr: .105, spok: .4,  kg: 4500,  k: '#ff8a3a', d: 'Wykuty przez Raka Kowala.' },
  { n: 'Kotwica Czarnej Głębi', cena: 380000, gdzie: [4], szcz: 2.4, tempo: 2.05, kontr: .13, spok: .5, kg: 30000, k: '#8d7bff', d: 'Trzeba ją raczej prosić niż zarzucać.' },
  { n: 'Wąs Pramatki',     cena: null,   gdzie: [],  szcz: 3.4, tempo: 2.6,  kontr: .16,  spok: .6,  kg: 99999, k: '#8dfff0', d: 'Nagroda za komplet atlasu.' },
];
const PRZYNETY = {
  robak:   { n: 'Robak',          cena: 4,   gdzie: 0, szcz: 0,   tempo: 1.35, mut: 1, d: 'Szybsze brania' },
  kukur:   { n: 'Kukurydza',      cena: 9,   gdzie: 0, szcz: .3,  tempo: 1.1,  mut: 1, d: 'Trochę szczęścia' },
  blysk:   { n: 'Błystka',        cena: 45,  gdzie: 1, szcz: .7,  tempo: 1.25, mut: 1, d: 'Sporo szczęścia' },
  pyl:     { n: 'Perłowy pył',    cena: 160, gdzie: 2, szcz: .2,  tempo: 1.1,  mut: 4, d: 'Mutacje cztery razy częściej' },
  sercel:  { n: 'Lodowe serduszko', cena: 380, gdzie: 3, szcz: 1.2, tempo: 1.5, mut: 1.5, d: 'Dużo szczęścia i szybkie brania' },
  zar:     { n: 'Wieczny żar',    cena: 900, gdzie: 4, szcz: 2,   tempo: 1.6,  mut: 2.5, d: 'Najlepsza przynęta w grze' },
};
const LODZIE = [
  { n: 'Łupinka',       cena: 0,     v: 250, k: '#a4683a', k2: '#6e4122', d: 'Pływa. Zwykle.' },
  { n: 'Mewka',         cena: 1400,  v: 390, k: '#f3efe2', k2: '#e0563c', d: 'Mały żagiel i wielkie ambicje.' },
  { n: 'Parowa Berta',  cena: 11000, v: 560, k: '#2f6f73', k2: '#ffc83d', d: 'Kocioł mruczy jak kot.' },
  { n: 'Błyskawica',    cena: 65000, v: 800, k: '#e8443a', k2: '#fff1d2', d: 'Widać głównie pianę.' },
];
const RUNA_CENA = 2500;
const RUNY = {
  prad:    { n: 'Runa Prądu',    waga: 20, d: 'brania szybsze o 30%', tempo: 1.3 },
  fart:    { n: 'Runa Fartu',    waga: 18, d: '+40 szczęścia', szcz: .4 },
  chwyt:   { n: 'Runa Chwytu',   waga: 16, d: 'większe pole holu', kontr: .035 },
  spokoj:  { n: 'Runa Spokoju',  waga: 16, d: 'spokojniejsze ryby', spok: .15 },
  sila:    { n: 'Runa Siły',     waga: 14, d: 'dwa razy większy udźwig', kg: 2 },
  polysk:  { n: 'Runa Połysku',  waga: 9,  d: 'mutacje dwa razy częściej', mut: 2 },
  kupiec:  { n: 'Runa Kupca',    waga: 9,  d: 'ryby warte 20% więcej', cena: 1.2 },
  zorza:   { n: 'Runa Zorzy',    waga: 3,  d: '+80 szczęścia, większe pole i ceny o 10% wyższe', szcz: .8, kontr: .03, cena: 1.1 },
};
const POGODY = {
  slonce: { n: 'Słonecznie', waga: 42, szcz: 0,   tempo: 1 },
  chmury: { n: 'Pochmurno',  waga: 24, szcz: .05, tempo: 1.05 },
  deszcz: { n: 'Deszcz',     waga: 18, szcz: .1,  tempo: 1.25 },
  mgla:   { n: 'Mgła',       waga: 14, szcz: .25, tempo: 1 },
  burza:  { n: 'Burza',      waga: 10, szcz: .3,  tempo: 1.15 },
};
