# Pages — OurMoney Landing

> Rejestr wszystkich stron, sekcji i ich hierarchii treści.
> Aktualizuj przy każdej nowej stronie lub sekcji.

---

## Strona główna (`/`)

**Status**: Done
**Cel**: Konwersja odwiedzającego w użytkownika aplikacji
**Lokalizacje**: `/pl/` (domyślna), `/en/`
**Plik**: `src/app/[locale]/page.tsx`

### Sekcje

| # | Sekcja | Komponent | Treść z | Status |
|---|--------|-----------|---------|--------|
| 1 | Hero | `HeroSection` | messages/ + Sanity (avatary) | Done |
| 2 | Pain Points | `PainPointsSection` | messages/ | Done |
| 3 | Zajawka kalkulatora | `CalculatorTeaserSection` | messages/ | Done |
| 4 | Jak to działa | `HowItWorksSection` | messages/ | Done |
| 5 | Funkcje | `FeaturesSection` | messages/ | Done |
| 6 | Analiza AI | `AiReportSection` | messages/ | Done |
| 7 | Brand Promise | `BrandPromiseSection` | messages/ | Done |
| 8 | Testimonials | `TestimonialsSection` | Sanity | Done |
| 9 | Przed/po + porównanie | `ComparisonSection` | messages/ | Done |
| 10 | Zaufanie | `TrustSection` | messages/ | Done |
| 11 | Cennik | `PricingSection` | messages/ | Done |
| 12 | FAQ | `FAQSection` | messages/ | Done |
| 13 | CTA Banner | `CTABanner` | messages/ | Done |

**Hero bg**: `public/hero-bg.webp` (para z zawiązanymi oczami)

**Bez sekcji z postami bloga.** Świadoma decyzja: fetch postów z `revalidate: 3600`
skracał okno regeneracji strony głównej z 24 h do 1 h (strona zostawała statyczna,
ale przebudowywała się 24× częściej). Blog jest linkowany z nagłówka i stopki.

**Hierarchia nagłówków**: eyebrow (`hero.eyebrow`) niesie frazę kluczową nad H1, H1
zostaje hookiem emocjonalnym z `AnimatedWord`, subheadline jest `<h2>`. Nazwy funkcji
w akordeonie to `<h3>` opakowujące `<button>` (odwrotnie byłoby niepoprawne — `<button>`
przyjmuje wyłącznie treść frazową).

**Sekcja 9** powstała ze scalenia `BeforeAfterSection` z `ComparisonSection` — obie
niosły ten sam argument („z nami lepiej niż bez nas"). Karty przed/po żyją teraz
w `BeforeAfterCards`, animowana obwódka nagłówka w `ScribbleWord` (client), sama
sekcja pozostaje serwerowa.

**Sekcja 2 (Pain Points)** — redesign 2026-09-13 (plan `ai-lib/plans/2026-09-13-redesign-sekcji-pain-points.md`):
„karty rozmowy". Każda karta = `h3` (twierdzenie, nie pytanie) → `<figure>` z mikro-dialogiem pary
(dwie dymki: jasna po lewej, ciemna po prawej; imiona Agnieszka/Rafał, EN Anna/Mark — w `messages/`)
→ zdanie o koszcie. Pod siatką „most" do kalkulatora: zdanie + link `#kalkulator` z `ArrowDown`.
Sekcja ma kotwicę `#wyzwania`, `aria-labelledby`, `role="list"`, `data-section-view="pain_points"`.
Server Component, bez obrazów i nowego JS (tylko `ScrollReveal`). Kolejność kart celowa:
podział → kłótnie → plany (karta 1 jest zawiasem do kalkulatora). Zamiast ikon lucide (HowItWorks i BrandPromise
mają już ikony) każda karta ma autorską spot-illustration inline SVG w prawym górnym rogu
(`PainPointIllustration`, `kind` z `messages/`: `split` waga / `argument` dymki z iskrą / `plans` flaga na wzgórzu). Pełny audyt UX: `ai-lib/plans/2026-09-13-audyt-sekcji-pain-points.md`.

---

## Blog — Lista postów (`/blog`)

**Status**: Done (skeleton — Sanity fetch zakomentowany, czeka na credentials)
**Cel**: SEO, content marketing, budowanie authority
**Lokalizacje**: `/pl/blog`, `/en/blog`

### Elementy strony

| Element | Opis |
|---------|------|
| Nagłówek | Tytuł sekcji + opis |
| Lista postów | Grid / lista z thumbnail, tytuł, excerpt, data, czas czytania |
| Paginacja | Lub infinite scroll (TBD) |
| Kategorie / tagi | Strony kategorii — patrz niżej |

---

## Blog — Kategoria (`/blog/kategoria/[slug]`)

**Status**: Done
**Ścieżki**: `/pl/blog/kategoria/[slug]`, `/en/blog/category/[slug]`
**Plik**: `src/app/[locale]/blog/kategoria/[slug]/page.tsx`

Lista postów jednej kategorii, filtrowana po `language`. Dokumenty `category`
w Sanity są wspólne dla obu locale (nie mają pola `language`), więc ta sama
kategoria ma stronę PL i EN, ale różną zawartość.

| Element | Opis |
|---------|------|
| Nagłówek | Nazwa kategorii jako H1 + lead z `CategoryPage.metaDescription` |
| Lista | `BlogPostCard` w gridzie, pusty stan gdy brak postów w danym języku |
| JSON-LD | `CollectionPage` + `BreadcrumbList` |
| Wejście | Pigułka kategorii w nagłówku posta (wcześniej `<span>`, teraz `Link`) |

Do sitemapy trafiają wyłącznie kategorie mające co najmniej jeden post
(`CATEGORIES_WITH_POSTS_QUERY`) — pusta kategoria to thin content.

---

## Blog — Pojedynczy post (`/blog/[slug]`)

**Status**: Planned (strona do zbudowania po podłączeniu Sanity)
**Cel**: SEO na długi ogon, konwersja przez CTA w treści
**Lokalizacje**: `/pl/blog/[slug]`, `/en/blog/[slug]`

### Elementy strony

| Element | Opis |
|---------|------|
| Hero posta | Tytuł, autor, data, czas czytania, obraz główny |
| Treść | Portable Text (Sanity) — nagłówki, akapity, obrazki, cytaty |
| CTA inline | W treści lub po treści → rejestracja w app |
| Powiązane posty | 2-3 posty z tej samej kategorii |
| JSON-LD | `Article` structured data |

---

## Kalkulator podziału wydatków (`/kalkulator`)

Darmowe narzędzie bez rejestracji - demo wartości produktu + landing pod reklamy TOF i long-tail SEO
("jak dzielić wydatki w związku przy różnych zarobkach").

### Sekcje
| # | Sekcja | Komponent | Treść |
|---|--------|-----------|-------|
| 1 | Hero + narzędzie | `SplitCalculator` (client) | H1, opis, karta kalkulatora nad zagięciem |
| 2 | Jak liczymy | inline w page.tsx | Wyjaśnienie wzoru na konkretnych liczbach |
| 3 | FAQ | inline w page.tsx | 3 pytania (wchodzą do FAQPage JSON-LD) |
| 4 | CTA | `CTABanner` | Wspólny banner |

Kalkulator ma przełącznik zasady podziału odpowiadający `SplitType` z aplikacji
(`equal | proportional | tracking`). Liczalne są dwa tryby - `tracking` nic nie dzieli,
więc jest tylko wspomniany w nocie pod CTA. Niezależnie od wybranego trybu wynik pokazuje
różnicę względem drugiego modelu - to jest moment "aha".

Logika liczenia jest 1:1 z aplikacją (`ProportionVisualizationScreen` + `partnerBalance.utils`):
najpierw zaokrąglony procent udziału, dopiero z niego kwota. Donut ma tę samą geometrię
(innerRadius 50 / outerRadius 80 / paddingAngle 2) i te same kolory (#bbff00, #3f3f46),
ale rysowany jest inline SVG - bez dociągania recharts na landing.

Samo narzędzie żyje wyłącznie na `/kalkulator` — homepage ma w tym miejscu tylko zajawkę
(`CalculatorTeaserSection`, między PainPoints a HowItWorks): nagłówek, opis i CTA "Otwórz kalkulator"
linkujące do strony. Dzięki temu treść nie duplikuje się między `/` a `/kalkulator`,
a cały sygnał SEO narzędzia zbiera dedykowana strona. `/kalkulator` jest osobną pozycją
w nawigacji głównej (Header) i w stopce.

---

## Sekcja: Analiza AI (homepage)

`AiReportSection` + `AiReportCard` - odwzorowanie raportu AI z aplikacji (`AIInsightsCard.tsx`
zasilany edge functionem `generate-financial-insights`, Gemini 2.5 Flash). Struktura i nazwy sekcji
są 1:1 z produktem: podsumowanie + cztery kafle liczb (Przychody / Wydatki / Oszczędności /
Stopa oszczędności), "Kluczowe spostrzeżenia" z typem `positive` / `warning`, "Rekomendacja"
z priorytetem i spodziewanym efektem.

Treść jest **przykładowa** - oznaczona plakietką "Przykładowy raport" i przypisem, że raport
powstaje z realnych transakcji po pełnym miesiącu. To celowe: realny użytkownik przez pierwsze
tygodnie nie ma danych, z których AI mogłoby cokolwiek policzyć, a landing nie może obiecywać
czegoś, czego produkt nie dowiezie w dniu rejestracji.

Kolory z systemu landingu, nie z aplikacji (appka używa tam niebieskiego, landing ma akcent limonkowy).

---

## Strony dodatkowe

| Strona | Ścieżka | Status |
|--------|---------|--------|
| O nas | `/[locale]/o-nas` | Done |
| Kontakt | `/[locale]/kontakt` | Done |
| Polityka prywatności | `/[locale]/polityka-prywatnosci` | Done |
| Regulamin | `/[locale]/regulamin` | Done (placeholder content) |
| Co nowego (release notes) | `/[locale]/co-nowego` (EN: `/en/whats-new`) | Done |
| Przejście do aplikacji | `/[locale]/start` | Done |
| 404 | `app/not-found.tsx` | Done |
| Strona features | `/features` | TBD |
| Cennik | `/pricing` | TBD |

---

## Co nowego (`/co-nowego`)

Lista release notes aplikacji z dokumentów Sanity `release` (`RELEASES_QUERY`, najnowsze wg `publishedAt`).
Dokumenty wypycha workflow `sanity-release-notes.yml` z repo aplikacji (publiczna sekcja GitHub Release
między `<!-- public -->` a `<!-- /public -->`) — landing tylko czyta.

| Element | Opis |
|---------|------|
| Render | `ReleaseNotesMarkdown` — własny parser Markdowna do elementów Reacta (nagłówki, listy, akapity, cytaty, kod, inline bold/italic/link). Bez HTML z treści, linki tylko http(s)/mailto/względne |
| Kotwice | Każdy release ma `id="v<wersja>"` (np. `/pl/co-nowego#v0.4.2`) — brak osobnych podstron |
| ISR | `revalidate: 3600`, tag `releases` (webhook `/api/revalidate` z `_type: release`) |
| EN | `/en/whats-new` pokazuje polską treść z angielskim UI + informacją o języku, `noindex`, bez hreflang; w sitemapie tylko PL |
| Link do GitHuba | Nie renderowany — repo aplikacji jest prywatne |
| Pusty stan | Ciemna sekcja z napisem „v1.0” w tle i komunikatem `ReleasesPage.empty` |

---

## `/[locale]/start` — bramka do aplikacji

Dynamiczna (`force-dynamic`), `noindex`, poza sitemapą i poza layoutem Header/Footer. Cel jedynego wyjścia z landingu do produktu.

| Element | Opis |
|---------|------|
| Detekcja platformy | Serwer czyta `user-agent` (render bez migotania), klient doprecyzowuje `detectPlatformClient()` — łapie iPadOS 13+ podszywający się pod Maca |
| Targety | `APP_TARGETS` w `src/lib/appLinks.ts` — iOS / Android / web. iOS → App Store (`https://apps.apple.com/app/id<APP_STORE_ID>`), gdy stała `APP_STORE_ID` jest wypełniona; pusta = iOS na PWA jak przed publikacją. Android i web → `https://app.ourmoney.pl/`. `STORE_AVAILABLE.ios` wynika z `APP_STORE_ID` i steruje komunikatem "już wkrótce" oraz etykietą przycisku (`manualCtaAppStore`) |
| Atrybucja App Store | Link do App Store dostaje token kampanii App Store Connect: `ct` = `utm_campaign`, potem `utm_source`, bez UTM-ów `landing` (max 40 znaków), `pt` = `APP_STORE_PROVIDER_TOKEN` (gdy wypełniony), `mt=8`. Bez `plan`, `locale` i pozostałych UTM-ów — App Store ich nie czyta (`buildAppStoreUrl()`) |
| Plan | `?plan=premium` tylko z CTA Premium w cenniku; przenoszony dalej na URL aplikacji. Pozostałe CTA bez parametru |
| Język | `?locale=pl|en` doklejane do **każdego** URL-a aplikacji przez `withAppLocale()`. Wartość z locale landingu, nie z `navigator.language`. Zawsze lowercase, zawsze w query (przed `#` — aplikacja trzyma w hashu tokeny auth) |
| Atrybucja | `utm_*`, `ref`, `gclid`, `fbclid`, `msclkid` z URL-a `/start` przenoszone na aplikację (`pickForwardedParams()`) — redirect nie gubi kampanii |
| Redirect | `window.location.replace()` po 1200 ms + zawsze widoczny przycisk ręczny |
| Analytics | GA4 `app_open` (`platform`, `plan`, `locale`) |

---

## Shared Layout

| Komponent | Opis |
|-----------|------|
| `Header` | Logo, nawigacja, przycisk CTA, przełącznik języka (PL/EN) |
| `Footer` | Linki, social media, copyright, linki prawne |
| `Navigation` | Responsywna (hamburger mobile, full desktop) |

**Motyw świąteczny (cały serwis)**: flaga PostHog `landing-christmas-theme` (projekt OurMoney, https://eu.posthog.com/project/124095/feature-flags/401506), przełącznik Enabled. `isChristmasThemeEnabled()` w `src/lib/christmasTheme.ts` pyta `/flags?v=2` na serwerze (stały `distinct_id`, Data Cache 300 s, timeout 2 s, każdy błąd = wersja zwykła). Wywołuje go `[locale]/layout.tsx`: przy włączonej fladze ustawia `html[data-festive]` i renderuje `ChristmasSnow` (padający śnieg `position: fixed` nad stroną, pod nawigacją). Reszta to CSS w `globals.css` pod `html[data-festive]`: czapa śniegu na przyciskach `.sheen` i kaflach `.snowcap`, czapka Mikołaja `SantaHat` (w `Logo` oraz nakładka na `<img>` logo w `Footer`), lampki `ChristmasLights` w `CTABanner` (`.festive-only`, zawsze w DOM, ukryte bez motywu). Fetch w layoucie skraca ISR wszystkich statycznych tras do 5 min. Env: `POSTHOG_PROJECT_TOKEN` (token projektu `phc_…`, bez niego motyw zawsze wyłączony), opcjonalnie `POSTHOG_HOST` (domyślnie `https://eu.i.posthog.com`), `CHRISTMAS_THEME_FORCE=on|off` wymusza wersję lokalnie lub na Preview. Flaga ma `evaluation_runtime: all`: przy `server` PostHog nie rozpoznaje gołego fetch z Node jako serwera i pomija flagę.

---

## Generowane strony (automatyczne)

| Strona | Generator |
|--------|-----------|
| `/sitemap.xml` | `app/sitemap.ts` |
| `/robots.txt` | `app/robots.ts` |
| `/studio/...` | Sanity Studio (embedded) |

---

_Ostatnia aktualizacja: 2026-03-14 (inicjalizacja Next.js)_
