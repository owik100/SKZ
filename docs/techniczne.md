# Informacje techniczne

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
| `npm run build` | przygotowuje fonty, buduje stronę do `dist/` i tworzy plik trybu offline |
| `npm start` | uruchamia zbudowaną stronę na tym komputerze |
| `npm run check` | sprawdza typy |
| `npm test` | sprawdza zbudowaną stronę, w tym odnośniki wewnętrzne |
| `npm run data` | składa `src/data/` z `content/` i `research/`; brakujące okładki pobiera z internetu |
| `npm run news` | szuka nowych wydań i piosenek w Apple Music i Wikipedii; niczego nie zmienia |

Po zmianach w `content/` uruchom najpierw `npm run data`, a potem `npm run build`. Aktualności z `content/news.mjs` nie wymagają `npm run data`. Jak dopisać wiadomość albo nowe wydanie, opisuje [aktualizacja.md](aktualizacja.md).

`npm run dev` i `npm run build` zaczynają od `scripts/fonts.mjs`. Skrypt zostawia w fontach tylko znaki użyte w `content/` i `src/`, a wynik zapisuje w `src/assets/fonts/` i `src/styles/fonts.css`. Te pliki trzeba commitować. `npm test` zgłosi błąd, jeśli na stronie pojawi się koreański znak, którego nie ma w foncie.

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
