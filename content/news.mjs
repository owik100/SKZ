// Aktualności: strona /aktualnosci/, trzy najnowsze na stronie głównej i kanał RSS.
// Pisz własnymi słowami i z pełnymi datami („19 stycznia 2027”, nie „za miesiąc”).
// id: raz opublikowanego nie zmieniaj, bo czytniki RSS pokażą wpis drugi raz.
// date: dzień ogłoszenia (RRRR-MM-DD). sources: [nazwa, adres https].
// Opcjonalnie: list [[etykieta, wartość]], links [[tekst, adres na stronie]] oraz obrazek: release (slug wydania) albo photo (id z photos.json).
export default [
  {
    id: 'step-out-2027', date: '2027-01-01', title: 'Trzy albumy w planach na 2027 rok',
    text: 'W wideo „STEP OUT 2027” zespół zapowiedział trzy wydawnictwa. Pierwszym będzie solowy album Lee Know „KNOW”, który ukaże się 19 stycznia 2027. Później mają się pojawić album nagrany przez część członków oraz nowy album całej grupy, oba bez podanych jeszcze terminów.',
    sources: [['Stray Kids (YouTube)', 'https://www.youtube.com/watch?v=At47fE_R3jY'], ['SBS News', 'https://news.sbs.co.kr/english/article.do?news_id=N1008919467'], ['Chosunbiz', 'https://biz.chosun.com/en/en-entertainment/2027/01/01/6CSI3JPOHJBKPJEIXQEWZYTQDU/']],
    links: [['Lee Know', '/czlonkowie/lee-know/']],
  },
  {
    id: 'cnn-slash', date: '2027-01-01', title: 'Stray Kids zagrali „SLASH” w sylwestrowym programie CNN',
    text: 'W programie „New Year’s Eve Live: Around the World” zespół wystąpił w sylwestrową noc 31 grudnia czasu USA. Cała ósemka wykonała specjalny występ z „SLASH”, piosenką ze ścieżki dźwiękowej filmu „Deadpool & Wolverine”.',
    sources: [['SBS News', 'https://news.sbs.co.kr/english/article.do?news_id=N1008919467'], ['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202701011042007']],
    links: [['O „SLASH”', '/piosenki/slash/']],
  },
  {
    id: 'know-lista-utworow', date: '2026-12-27', title: 'Znamy listę utworów z „KNOW”',
    text: 'Na solowej płycie Lee Know będzie pięć piosenek, a główną jest „You or Nothing”. W „Rolling Paper (Love Letter)” gościnnie wystąpi Han. „Phone Me” z raperem PENOMECO ukaże się wcześniej, 12 stycznia 2027.',
    sources: [['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202612270953007']],
    links: [['Lee Know', '/czlonkowie/lee-know/'], ['Han', '/czlonkowie/han/']],
  },
  {
    id: 'sylwester-cnn', date: '2026-12-24', title: 'Stray Kids w sylwestrowym programie CNN',
    text: 'Zespół przygotował specjalny występ do „New Year’s Eve Live: Around the World”. Stacja nadaje program 31 grudnia 2026.',
    sources: [['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202612240715007/']],
  },
  {
    id: 'know-zapowiedz', date: '2026-12-23', title: 'Lee Know wyda solową płytę „KNOW”',
    text: 'Premiera 19 stycznia 2027. To pierwszy solowy album członka Stray Kids. Ukaże się, zanim Lee Know zacznie służbę wojskową.',
    sources: [['The Korea Herald', 'https://www.koreaherald.com/article/10978307'], ['The Korea Times', 'https://www.koreatimes.co.kr/entertainment/k-pop/20261223/stray-kids-lee-know-to-drop-solo-album-before-enlistment']],
    links: [['Lee Know', '/czlonkowie/lee-know/']], photo: 'lee-know-2',
  },
  {
    id: 'skz-replay-2026-pt-2', date: '2026-12-17', title: '„SKZ-Replay 2026 Pt.2” już w serwisach',
    text: 'Składanka zbiera 21 utworów, w tym takie, których wcześniej nie było w serwisach z muzyką. Główną piosenką jest „Irreplaceable”.',
    sources: [['The Korea Times', 'https://www.koreatimes.co.kr/entertainment/k-pop/20261217/stray-kids-brings-21-fan-favorites-to-streaming-as-year-end-gift']],
    links: [['Lista utworów', '/wydania/skz-replay-2026-pt-2/'], ['O „Irreplaceable”', '/piosenki/irreplaceable/']], release: 'skz-replay-2026-pt-2',
  },
  {
    id: 'run-it-seoul-special', date: '2026-12-15', title: 'Nowy rok zaczną od koncertów w Seulu',
    text: '„RUN IT SEOUL SPECIAL” odbędzie się 1 i 2 stycznia 2027 w Gocheok Sky Dome. Drugi koncert pokaże na żywo Coupang Play, serwis dostępny w Korei.',
    sources: [['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202612151357007']],
  },
  {
    id: 'hongkong-i-tajpej', date: '2026-12-14', title: 'Hongkong i Tajpej na koniec roku',
    text: '5 grudnia 2026 zespół zagrał swój pierwszy koncert na stadionie Kai Tak w Hongkongu, a 12 grudnia wystąpił w wyprzedanej hali Taipei Dome. Był to ostatni koncert trasy „Run It” w 2026 roku.',
    sources: [['The Korea Herald', 'https://www.koreaherald.com/article/10962372'], ['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202612141435007']],
  },
  {
    id: 'suiatsu-milion', date: '2026-12-04', title: 'Milion egzemplarzy „Suiatsu” w dniu premiery',
    text: 'Tyle sztuk czwartej japońskiej minipłyty trafiło do sklepów 25 listopada 2026. Dane podała wytwórnia Sony Music Labels i dotyczą one dostaw, a nie sprzedaży.',
    sources: [['Sports Kyunghyang', 'https://sports.khan.co.kr/en/article/202612040822007']],
    links: [['O płycie „Suiatsu”', '/wydania/suiatsu/']], release: 'suiatsu',
  },
  {
    id: 'billboard-podsumowanie-2026', date: '2026-12-01', title: 'Pierwsze miejsce w podsumowaniu roku „Billboardu”',
    text: 'Stray Kids są pierwszymi wykonawcami k-popu na szczycie rocznej listy Top Album Sales Artists, czyli artystów z najlepszą sprzedażą albumów. Wśród duetów i zespołów zajęli szóste miejsce.',
    sources: [['The Korea Herald', 'https://www.koreaherald.com/article/10955454']],
  },
  {
    id: 'in-no-return', date: '2026-11-17', title: 'I.N wydał piosenkę „No Return”',
    text: 'Solowy utwór ukazał się 17 listopada 2026. I.N współtworzył jego słowa i melodię.',
    sources: [['The Korea Herald', 'https://www.koreaherald.com/article/10939556']],
    links: [['I.N', '/czlonkowie/in/']], photo: 'in-1',
  },
  {
    id: 'run-it-europa-2027', date: '2026-11-09', title: 'Trasa „Run It” przyjedzie do Europy w lipcu 2027',
    text: 'W planie jest siedem miast, ale żadne z nich nie leży w Polsce. Drugie koncerty w Londynie i Arnhem dołożono później. W Europie i Ameryce Północnej zespół wystąpi w siódemkę, bo Lee Know będzie wtedy w wojsku. Trasa po Ameryce Północnej potrwa od 16 maja do 29 czerwca.',
    list: [['Paryż', '9 lipca, Plenitude Arena'], ['Londyn', '13 i 14 lipca, Tottenham Hotspur Stadium'], ['Monachium', '17 lipca, Allianz Arena'], ['Wiedeń', '21 lipca, Ernst-Happel-Stadion'], ['Barcelona', '24 lipca, Estadi Olímpic'], ['Arnhem', '27 i 28 lipca, GelreDome'], ['Mediolan', '31 lipca, San Siro']],
    sources: [['Ticketmaster', 'https://discover.ticketmaster.com/stray-kids-2027-tour-dates/'], ['GelreDome', 'https://www.gelredome.nl/evenement/stray-kids-world-tour-run-it-arnhem-28'], ['InMusic', 'https://inmusicblog.com/k-pop/stray-kids-run-it-world-tour-second-london-date/']],
    links: [['Wszystkie trasy', '/zespol/']], photo: 'group-2',
  },
  {
    id: 'lee-know-wojsko', date: '2026-11-05', title: 'Lee Know pierwszy pójdzie do wojska',
    text: 'JYP Entertainment potwierdziło, że Lee Know zacznie obowiązkową służbę w pierwszym kwartale 2027 roku. Dokładnej daty wytwórnia nie podała.',
    sources: [['The Korea Herald', 'https://www.koreaherald.com/article/10928221']],
    links: [['Lee Know', '/czlonkowie/lee-know/']],
  },
];
