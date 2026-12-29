# SKZ Centrum

Polskie centrum informacji o zespole Stray Kids: członkowie, solowe projekty, wydania i piosenki. Strona działa jako PWA, czyli można ją zainstalować jak aplikację i przeglądać bez internetu.

> **To nieoficjalna strona fanowska.** Nie jest związana z JYP Entertainment ani z zespołem.

**Strona:** <https://owik100.github.io/SKZ/>

## Co jest w środku

- **Zespół i członkowie:** historia, liczby i osobna strona każdego z ośmiu członków
- **Solo:** solowe projekty członków
- **Wydania:** 62 wydania oraz osobno 68 wersji i remiksów
- **Piosenki:** 263 utwory z polskim tytułem, wyszukiwarką i filtrami, a przy większości także z opisem treści
- **Aktualności:** krótkie wiadomości ze źródłami i własny [kanał RSS](https://owik100.github.io/SKZ/rss.xml)
- **Dodatki:** 30-sekundowe fragmenty, losowanie piosenki oraz ulubione, oceny i notatki zapisywane w przeglądarce (strona „Moje”, z kopią do pliku)

Stan danych: grudzień 2026.

Pełnych tekstów piosenek ani ich tłumaczeń tu nie ma, bo chroni je prawo autorskie. Zamiast nich są polskie omówienia i odnośniki do serwisów z tekstami. Polskie tytuły to propozycje autorów strony, nie oficjalne przekłady.

## Uruchomienie

Potrzebny jest [Node.js](https://nodejs.org/) w wersji 22.23.4 lub nowszej.

```sh
npm install
npm run build
npm start
```

Strona będzie dostępna pod adresem <http://localhost:4380/>. W systemie Windows po zbudowaniu wystarczy dwukrotnie kliknąć `Uruchom.cmd`.

## Polecenia

| Polecenie | Co robi |
| --- | --- |
| `npm run dev` | podgląd na żywo podczas pracy (bez trybu offline) |
| `npm run build` | buduje stronę do `dist/` i tworzy plik trybu offline |
| `npm start` | uruchamia zbudowaną stronę na tym komputerze |
| `npm run check` | sprawdza typy |
| `npm test` | sprawdza zbudowaną stronę, w tym odnośniki wewnętrzne |
| `npm run data` | składa `src/data/` z `content/` i `research/`; brakujące okładki pobiera z internetu |
| `npm run news` | szuka nowych wydań i piosenek w Apple Music i Wikipedii; niczego nie zmienia |

Po zmianach w `content/` uruchom najpierw `npm run data`, a potem `npm run build`. Aktualności z `content/news.mjs` nie wymagają `npm run data`. Jak dopisać wiadomość albo nowe wydanie, opisuje [docs/aktualizacja.md](docs/aktualizacja.md).

## Publikacja

Po każdym pushu do gałęzi `main` GitHub sprawdza stronę, buduje ją i publikuje na GitHub Pages (plik `.github/workflows/pages.yml`). W ustawieniach repozytorium, w Settings → Pages, źródłem musi być „GitHub Actions”.

Adres i podfolder ustawiają zmienne `SITE_URL` i `BASE_PATH` w tym pliku. Bez nich strona działa lokalnie pod zwykłym adresem `/`. Po zmianie nazwy repozytorium trzeba poprawić `BASE_PATH`.

## Google

Każda strona ma własny tytuł i opis, obrazek podglądu dla komunikatorów, dane strukturalne i adres kanoniczny. Mapa strony (`sitemap.xml`) powstaje przy budowaniu, więc nowe piosenki i wydania trafiają do niej same. `npm test` pilnuje, żeby niczego nie brakowało.

Ustawienie `googleVerification` w `src/lib/site.ts` to kod z [Google Search Console](https://search.google.com/search-console) (metoda „Tag HTML”). Po potwierdzeniu strony trzeba tam raz zgłosić `sitemap.xml`.

## Foldery

| Folder | Zawartość |
| --- | --- |
| `content/` | polskie treści: opisy piosenek, wydań, członków i zespołu |
| `src/` | strony, komponenty, wygląd, zdjęcia i gotowe dane |
| `public/` | ikony i manifest aplikacji |
| `scripts/` | składanie danych, tryb offline, serwer lokalny i testy |
| `docs/` | instrukcja aktualizacji danych |
| `research/` | materiały źródłowe i jednorazowe skrypty; z części korzysta `npm run data` |

Technologie: [Astro](https://astro.build/), TypeScript i własny service worker.

## Źródła i licencje

### Wikipedia

Biografie, daty, autorzy piosenek i miejsca na listach pochodzą z angielskiej Wikipedii, głównie z artykułów [Stray Kids](https://en.wikipedia.org/wiki/Stray_Kids), [Stray Kids discography](https://en.wikipedia.org/wiki/Stray_Kids_discography) i [List of songs recorded by Stray Kids](https://en.wikipedia.org/wiki/List_of_songs_recorded_by_Stray_Kids) oraz z artykułów o członkach i płytach.

- Folder `research/wiki/` zawiera kopie kodu źródłowego tych artykułów, pobrane w grudniu 2026. Nazwa pliku odpowiada tytułowi artykułu, a autorów podaje historia zmian każdego artykułu w Wikipedii.
- `research/wikisongs.json` to dane wyciągnięte z listy piosenek.
- Te materiały oraz oparte na nich polskie streszczenia w `content/` i `src/data/` są dostępne na licencji [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pl).

Część opisów piosenek to opisy redakcyjne bez wskazanego źródła. Na stronie są tak oznaczone.

### Apple Music

Listy utworów, czasy trwania, okładki i fragmenty pochodzą z katalogu Apple Music. W repozytorium są tylko podstawowe dane potrzebne stronie (tytuły, daty, numery i czasy utworów) oraz odnośniki, a nie same okładki czy nagrania: te ładują się z serwerów Apple. Prawa do nich należą do ich właścicieli.

### Zdjęcia

Zdjęcia w `src/assets/photos/` pochodzą z Wikimedia Commons. Zostały zmniejszone, a na stronie są miejscami przycięte.

| Plik | Tytuł | Autor | Licencja |
| --- | --- | --- | --- |
| `group-1.jpg` | [Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1)](https://commons.wikimedia.org/wiki/File:Stray_Kids_at_the_40th_Golden_Disc_Awards,_January_10,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `group-2.jpg` | [Stray Kids in 2026](https://commons.wikimedia.org/wiki/File:Stray_Kids_in_2026.png) | TV10 (YouTube) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `bang-chan-1.jpg` | [Bang Chan of Stray Kids, February 23, 2026 (1)](https://commons.wikimedia.org/wiki/File:Bang_Chan_of_Stray_Kids,_February_23,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `bang-chan-2.jpg` | [Bang Chan from Stray Kids at the Fendi event, 15 July 2026 (1)](https://commons.wikimedia.org/wiki/File:Bang_Chan_from_Stray_Kids_at_the_Fendi_event,_15_July_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `bang-chan-3.jpg` | [Bang Chan from Stray Kids at the Fendi event, 15 July 2026 (2)](https://commons.wikimedia.org/wiki/File:Bang_Chan_from_Stray_Kids_at_the_Fendi_event,_15_July_2026_%282%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `lee-know-1.jpg` | [Lee Know at the Gucci Edit Room event, July 30, 2026 (1)](https://commons.wikimedia.org/wiki/File:Lee_Know_at_the_Gucci_Edit_Room_event,_July_30,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `lee-know-2.jpg` | [Lee Know at the Gucci Edit Room event, July 30, 2026 (4)](https://commons.wikimedia.org/wiki/File:Lee_Know_at_the_Gucci_Edit_Room_event,_July_30,_2026_%284%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `lee-know-3.jpg` | [Lee Know for Marie Claire Korea, April 22, 2026 (3)](https://commons.wikimedia.org/wiki/File:Lee_Know_for_Marie_Claire_Korea,_April_22,_2026_%283%29.png) | Marie Claire Korea | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `changbin-1.jpg` | [Changbin of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1)](https://commons.wikimedia.org/wiki/File:Changbin_of_Stray_Kids_at_the_40th_Golden_Disc_Awards,_January_10,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `changbin-2.jpg` | [01092026 Stray Kids CHANGBIN X AUTRY PhotoCall 1](https://commons.wikimedia.org/wiki/File:01092026_Stray_Kids_CHANGBIN_X_AUTRY_PhotoCall_1.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `changbin-3.jpg` | [01092026 Stray Kids CHANGBIN X AUTRY PhotoCall 9](https://commons.wikimedia.org/wiki/File:01092026_Stray_Kids_CHANGBIN_X_AUTRY_PhotoCall_9.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `hyunjin-1.jpg` | [Hyunjin of Stray Kids, September 24, 2025](https://commons.wikimedia.org/wiki/File:Hyunjin_of_Stray_Kids,_September_24,_2025.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `hyunjin-2.jpg` | [Hyunjin of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1)](https://commons.wikimedia.org/wiki/File:Hyunjin_of_Stray_Kids_at_the_40th_Golden_Disc_Awards,_January_10,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `hyunjin-3.jpg` | [03062026 Hyujin Airport Departure 3](https://commons.wikimedia.org/wiki/File:03062026_Hyujin_Airport_Departure_3.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `han-1.jpg` | [Han of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1)](https://commons.wikimedia.org/wiki/File:Han_of_Stray_Kids_at_the_40th_Golden_Disc_Awards,_January_10,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `han-2.jpg` | [Han of Stray Kids, June 20, 2026 (1)](https://commons.wikimedia.org/wiki/File:Han_of_Stray_Kids,_June_20,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `han-3.jpg` | [20062026 Stray Kids HAN Airport Departure 4](https://commons.wikimedia.org/wiki/File:20062026_Stray_Kids_HAN_Airport_Departure_4.jpg) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `felix-1.jpg` | [Stray Kids' Felix at the Happiz brand launch, 13 April 2026 (1)](https://commons.wikimedia.org/wiki/File:Stray_Kids%27_Felix_at_the_Happiz_brand_launch,_13_April_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `felix-2.jpg` | [Lee Felix of Stray Kids at the HERA photocall, 17 April 2026 (1)](https://commons.wikimedia.org/wiki/File:Lee_Felix_of_Stray_Kids_at_the_HERA_photocall,_17_April_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `felix-3.jpg` | [Felix of Stray Kids at Incheon Airport, 18 May 2026 (3)](https://commons.wikimedia.org/wiki/File:Felix_of_Stray_Kids_at_Incheon_Airport,_18_May_2026_%283%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `seungmin-1.jpg` | [Seungmin of Stray Kids, March 20, 2025](https://commons.wikimedia.org/wiki/File:Seungmin_of_Stray_Kids,_March_20,_2025.png) | 티비텐 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| `seungmin-2.jpg` | [Seungmin of Stray Kids at the Incheon Airport, February 21, 2026 (1)](https://commons.wikimedia.org/wiki/File:Seungmin_of_Stray_Kids_at_the_Incheon_Airport,_February_21,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `in-1.jpg` | [I.N of Stray Kids at the Incheon Airport, February 25, 2026 (1)](https://commons.wikimedia.org/wiki/File:I.N_of_Stray_Kids_at_the_Incheon_Airport,_February_25,_2026_%281%29.png) | K-POPIT 케이팝잇 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `group-3.jpg` | [180128 Stray Kids COEX Live Plaza Fan Signing](https://commons.wikimedia.org/wiki/File:180128_Stray_Kids_COEX_Live_Plaza_Fan_Signing.png) | 포에버 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| `group-4.jpg` | [190424 Stray Kids The Fact Music Awards](https://commons.wikimedia.org/wiki/File:190424_Stray_Kids_The_Fact_Music_Awards.png) | NewsInStar | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| `group-5.jpg` | [Stray Kids at the Music Core Mini Fan Meeting, November 11, 2023](https://commons.wikimedia.org/wiki/File:Stray_Kids_at_the_Music_Core_Mini_Fan_Meeting,_November_11,_2023.png) | 티비텐 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| `group-6.jpg` | [Stray Kids at Incheon Airport, May 3, 2024](https://commons.wikimedia.org/wiki/File:Stray_Kids_at_Incheon_Airport,_May_3,_2024.png) | 티비텐 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |

### Kroje pisma

[Archivo](https://github.com/Omnibus-Type/Archivo) i [Black Han Sans](https://github.com/zesstype/Black-Han-Sans), oba na licencji SIL Open Font License 1.1.

### Znaki serwisów

Ikony Apple Music, Spotify i YouTube pochodzą z [Simple Icons](https://simpleicons.org/) (CC0 1.0). Same znaki należą do tych firm i służą tylko do oznaczenia odnośników.

### Kod

Kod strony i skryptów jest dostępny na licencji [MIT](LICENSE). Nie obejmuje ona treści z Wikipedii i opartych na nich streszczeń, danych i okładek z Apple Music, zdjęć ani krojów pisma: dla nich obowiązują zasady podane wyżej.
