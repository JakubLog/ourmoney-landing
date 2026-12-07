// Motyw swiateczny strony glownej - wylacznik w PostHogu (flaga
// `landing-christmas-theme`, projekt OurMoney). Sprawdzany wylacznie na
// serwerze: statyczny HTML od razu ma wlasciwa wersje (bez migania motywu),
// a do przegladarki nie trafia posthog-js ani zaden identyfikator odwiedzajacego.

const FLAG_KEY = 'landing-christmas-theme';

// Odpowiedz /flags siedzi w Data Cache Next.js. Fetch z krotszym revalidate
// obniza ISR calej trasy, wiec strona glowna odswieza sie co 5 min zamiast raz
// na dobe - przelaczenie flagi widac na produkcji najpozniej po tym czasie.
const FLAG_REVALIDATE_SECONDS = 300;

type FlagsResponse = {
  flags?: Record<string, { enabled?: boolean }>;
};

export async function isChristmasThemeEnabled(): Promise<boolean> {
  // Podglad lokalny i na Vercel Preview bez ruszania flagi produkcyjnej
  const forced = process.env.CHRISTMAS_THEME_FORCE;
  if (forced === 'on') return true;
  if (forced === 'off') return false;

  const token = process.env.POSTHOG_PROJECT_TOKEN;
  if (!token) return false;
  const host = process.env.POSTHOG_HOST ?? 'https://eu.i.posthog.com';

  // Kazdy blad (brak sieci, timeout, 5xx, quota) = wersja zwykla. Flaga nigdy
  // nie moze zablokowac ani wywrocic renderu strony.
  try {
    const res = await fetch(`${host}/flags?v=2`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Staly distinct_id: flaga jest wylacznikiem dla calej strony i nie
      // targetuje osob, wiec jedno zapytanie obsluguje wszystkich odwiedzajacych
      body: JSON.stringify({ token, distinct_id: 'ourmoney-landing' }),
      next: { revalidate: FLAG_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as FlagsResponse;
    // Wylaczona flaga w ogole nie wraca w odpowiedzi - brak klucza = false
    return data.flags?.[FLAG_KEY]?.enabled === true;
  } catch {
    return false;
  }
}
