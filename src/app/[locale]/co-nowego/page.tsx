import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { absoluteUrl, ogImageUrl } from '@/lib/urls';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CTABanner } from '@/components/sections/CTABanner';
import { ReleaseNotesMarkdown } from '@/components/releases/ReleaseNotesMarkdown';
import { client, releasesFetchOptions } from '@/sanity/lib/client';
import { RELEASES_QUERY } from '@/sanity/lib/queries';

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

type Release = {
  _id: string;
  version: string;
  title: string | null;
  publishedAt: string;
  body: string | null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'ReleasesPage.meta' });
  const ogImage = ogImageUrl(t('title'), t('description'));
  return {
    title: t('title'),
    description: t('description'),
    // Release notes istnieja tylko po polsku - /en/whats-new pokazuje polska tresc
    // z angielskim interfejsem, wiec nie indeksujemy jej i nie deklarujemy hreflang
    // (para pl/en wskazywalaby te sama tresc pod dwoma jezykami).
    alternates: { canonical: absoluteUrl('/co-nowego', locale) },
    robots: locale === routing.defaultLocale ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: absoluteUrl('/co-nowego', locale),
      siteName: 'OurMoney',
      images: [{ url: ogImage, width: 1200, height: 630 }],
      locale: locale === 'pl' ? 'pl_PL' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [ogImage],
    },
  };
}

export default async function ReleasesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'ReleasesPage' });

  const releases = await client.fetch<Release[]>(RELEASES_QUERY, {}, releasesFetchOptions);
  const canonicalHref = absoluteUrl('/co-nowego', locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalHref}#webpage`,
        url: canonicalHref,
        name: t('title'),
        description: t('description'),
        inLanguage: locale === 'pl' ? 'pl-PL' : 'en-US',
        isPartOf: { '@id': 'https://ourmoney.pl/#website' },
        publisher: { '@id': 'https://ourmoney.pl/#organization' },
        ...(releases.length > 0 && {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: releases.map((release, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: release.title || t('versionLabel', { version: release.version }),
              url: `${canonicalHref}#v${release.version}`,
            })),
          },
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'pl' ? 'Strona główna' : 'Home',
            item: absoluteUrl('/', locale),
          },
          { '@type': 'ListItem', position: 2, name: t('badge'), item: canonicalHref },
        ],
      },
    ],
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>
        {/* Hero */}
        <section className="bg-dark pt-36 pb-16 px-6">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block bg-accent text-black text-xs font-semibold px-4 py-2 rounded-full mb-8">
              {t('badge')}
            </span>
            <h1 className="font-display text-5xl md:text-7xl text-white leading-[1.05] tracking-tight">
              {t('title')}
            </h1>
            <p className="text-base text-white/50 max-w-xl mt-6 leading-relaxed">
              {t('description')}
            </p>
            {locale !== 'pl' && releases.length > 0 && (
              <p className="text-sm text-white/50 mt-4">{t('languageNotice')}</p>
            )}
          </div>
        </section>

        {releases.length === 0 ? (
          <section className="bg-dark pb-32 px-6">
            <div className="max-w-3xl mx-auto text-center py-32 border-t border-white/8">
              <p
                className="font-display text-6xl md:text-8xl text-white/5 mb-6 select-none"
                aria-hidden="true"
              >
                v1.0
              </p>
              <p className="text-white/50 text-base">{t('empty')}</p>
            </div>
          </section>
        ) : (
          <section className="bg-white py-16 md:py-20 px-6">
            <div className="max-w-3xl mx-auto">
              {releases.map((release) => {
                const anchor = `v${release.version}`;
                // Tytul z GitHuba bywa samym tagiem - wtedy czytelniej pokazac "Wersja X"
                const hasOwnTitle = Boolean(release.title) && release.title !== anchor;
                return (
                  <article
                    key={release._id}
                    id={anchor}
                    aria-labelledby={`${anchor}-title`}
                    className="scroll-mt-32 py-12 border-t border-dark/8 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
                      <a
                        href={`#${anchor}`}
                        title={t('permalinkLabel', { version: release.version })}
                        className="inline-flex items-center bg-accent text-black font-semibold px-3 py-1 rounded-full hover:bg-accent-light transition-colors"
                      >
                        {anchor}
                      </a>
                      <time dateTime={release.publishedAt} className="text-dark/60">
                        {new Date(release.publishedAt).toLocaleDateString(
                          locale === 'pl' ? 'pl-PL' : 'en-US',
                          { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Warsaw' },
                        )}
                      </time>
                    </div>
                    {/* Tresc z GitHuba jest po polsku niezaleznie od locale strony */}
                    <h2
                      id={`${anchor}-title`}
                      lang={hasOwnTitle ? 'pl' : undefined}
                      className="font-display text-3xl md:text-4xl text-dark leading-tight mb-6"
                    >
                      {hasOwnTitle ? release.title : t('versionLabel', { version: release.version })}
                    </h2>
                    {release.body && (
                      <div lang="pl">
                        <ReleaseNotesMarkdown markdown={release.body} locale={locale} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <CTABanner locale={locale} />
      </main>
      <Footer />
    </>
  );
}
