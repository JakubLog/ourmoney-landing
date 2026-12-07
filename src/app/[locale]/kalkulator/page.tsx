import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Plus, X } from 'lucide-react';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CTABanner } from '@/components/sections/CTABanner';
import { SplitCalculator } from '@/components/sections/SplitCalculator';
import { startHref } from '@/lib/appLinks';
import { absoluteUrl, alternatesFor, ogImageUrl } from '@/lib/urls';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };
type FAQItem = { question: string; answer: string };
type SplitModel = { name: string; description: string; forWho: string };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'CalculatorPage.meta' });
  const ogImage = ogImageUrl(t('title'), t('description'));

  return {
    title: t('title'),
    description: t('description'),
    alternates: alternatesFor('/kalkulator', locale),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: absoluteUrl('/kalkulator', locale),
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

export default async function CalculatorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'CalculatorPage' });
  const faqItems = t.raw('faq') as FAQItem[];
  const howParagraphs = t.raw('howBody') as string[];
  const models = t.raw('models') as SplitModel[];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${absoluteUrl('/kalkulator', locale)}#app`,
        name: t('title'),
        url: absoluteUrl('/kalkulator', locale),
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: locale === 'pl' ? 'pl-PL' : 'en-US',
        description: t('subtitle'),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
        publisher: { '@id': 'https://ourmoney.pl/#organization' },
        isPartOf: { '@id': 'https://ourmoney.pl/#website' },
      },
      {
        '@type': 'FAQPage',
        '@id': `${absoluteUrl('/kalkulator', locale)}#faq`,
        inLanguage: locale === 'pl' ? 'pl-PL' : 'en-US',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'OurMoney',
            item: absoluteUrl('/', locale),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: t('title'),
            item: absoluteUrl('/kalkulator', locale),
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        {/* Hero + narzedzie nad zagieciem */}
        <section className="bg-dark px-6 pt-36 pb-24">
          <div className="mx-auto max-w-5xl">
            <div className="mb-12 text-center md:mb-16">
              <p className="mb-4 text-xs uppercase tracking-[0.2em] text-white/50">{t('eyebrow')}</p>
              {/* max-w wymusza lamanie na dwie linie juz na desktopie;
                  o rowny podzial linii dba globalna regula text-wrap: balance */}
              <h1 className="font-display mx-auto max-w-4xl text-4xl leading-tight text-white md:text-6xl">
                {t('title')}
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
                {t('subtitle')}
              </p>
            </div>

            <SplitCalculator
              locale={locale}
              ctaHref={startHref(locale)}
              placement="calculator_page"
            />
          </div>
        </section>

        {/* Jak liczymy + modele podzialu + FAQ */}
        <section className="bg-white px-6 py-20 md:py-28">
          <div className="mx-auto max-w-3xl">
            <ScrollReveal>
              <h2 className="font-display mb-6 text-3xl text-dark md:text-4xl">{t('howTitle')}</h2>
              <div className="space-y-5">
                {howParagraphs.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-relaxed text-dark/60">
                    {paragraph}
                  </p>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal className="mt-16" delay={100}>
              <h2 className="font-display mb-6 text-3xl text-dark md:text-4xl">
                {t('modelsTitle')}
              </h2>
              <p className="mb-8 text-base leading-relaxed text-dark/60">{t('modelsIntro')}</p>
              <ul className="m-0 grid list-none gap-4 p-0">
                {models.map((model) => (
                  <li key={model.name} className="snowcap rounded-card border border-dark/10 p-6">
                    <h3 className="mb-2 text-lg font-medium text-dark">{model.name}</h3>
                    <p className="text-sm leading-relaxed text-dark/60">{model.description}</p>
                    <p className="mt-3 text-sm leading-relaxed text-dark/60">{model.forWho}</p>
                  </li>
                ))}
              </ul>
            </ScrollReveal>

            <ScrollReveal className="mt-16" delay={100}>
              <h2 className="font-display mb-8 text-3xl text-dark md:text-4xl">{t('faqTitle')}</h2>
              {faqItems.map((item) => (
                <details key={item.question} className="group border-t border-dark/10">
                  <summary className="flex cursor-pointer items-center justify-between py-6">
                    <h3 className="pr-6 text-base font-medium text-dark">{item.question}</h3>
                    <span aria-hidden="true" className="shrink-0 text-dark/60">
                      <Plus size={18} className="faq-plus" />
                      <X size={18} className="faq-minus" />
                    </span>
                  </summary>
                  <div className="faq-answer pb-6">
                    <p className="max-w-xl text-sm leading-relaxed text-dark/60">{item.answer}</p>
                  </div>
                </details>
              ))}
              <div className="border-t border-dark/10" />
            </ScrollReveal>

            <ScrollReveal className="mt-16">
              <h2 className="font-display mb-4 text-3xl text-dark md:text-4xl">{t('moreTitle')}</h2>
              <p className="text-base leading-relaxed text-dark/60">{t('moreBody')}</p>
              <Link
                href="/blog"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-dark underline underline-offset-4 hover:text-dark/70"
              >
                {t('moreCta')}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </ScrollReveal>
          </div>
        </section>

        <CTABanner locale={locale} />
      </main>
      <Footer />
    </>
  );
}
