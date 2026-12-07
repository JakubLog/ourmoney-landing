import { TrackedCTALink } from '@/components/ui/TrackedCTALink';
import { isAppUrl, startHref, withAppLocale } from '@/lib/appLinks';

type Props = {
  heading: string;
  text?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  postSlug?: string;
  location?: string;
  locale?: string;
};

export function ArticleCTA({
  heading,
  text,
  buttonLabel,
  buttonUrl,
  postSlug,
  location = 'article_cta',
  locale = 'pl',
}: Props) {
  // Redaktor moze wpisac w Sanity link prosto do aplikacji - kierujemy go przez
  // strone przejscia /start, zeby iPhone trafil do App Store, a nie do PWA
  const effectiveUrl = buttonUrl
    ? isAppUrl(buttonUrl)
      ? startHref(locale)
      : withAppLocale(buttonUrl, locale)
    : undefined;
  return (
    <aside className="snowcap my-12 p-8 rounded-2xl bg-dark text-center not-prose" aria-label={heading}>
      <h3 className="font-display text-2xl md:text-3xl text-white mb-3 leading-tight">
        {heading}
      </h3>
      {text && (
        <p className="text-sm text-white/50 mb-8 max-w-sm mx-auto leading-relaxed">{text}</p>
      )}
      {effectiveUrl && buttonLabel && (
        <TrackedCTALink
          href={effectiveUrl}
          className="inline-flex items-center gap-2 bg-accent text-black font-semibold text-sm px-8 py-4 rounded-full hover:bg-accent-light transition-colors"
          location={location}
          locale={locale}
          postSlug={postSlug}
        >
          {buttonLabel}
        </TrackedCTALink>
      )}
    </aside>
  );
}
