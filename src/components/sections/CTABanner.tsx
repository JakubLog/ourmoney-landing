import { getTranslations } from 'next-intl/server';
import { Rocket } from 'lucide-react';
import { InvertDotButton } from '@/components/ui/InvertDotButton';
import { startHref } from '@/lib/appLinks';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionLead } from '@/components/ui/SectionLead';
import { SectionEyebrow } from '@/components/ui/SectionEyebrow';
import { ChristmasLights } from '@/components/ui/ChristmasLights';

type Props = { locale: string };

export async function CTABanner({ locale }: Props) {
  const t = await getTranslations({ locale, namespace: 'CTABanner' });

  return (
    <section data-section-view="cta_banner" className="bg-dark overflow-x-clip px-6 py-20 md:py-28">
      <ScrollReveal className="max-w-3xl mx-auto">
        <div className="relative">
          {/* Accent glow behind the glass card.
              40px = radius-hero (32) + inset (8) - promien koncentryczny, nie token.
              Inset 32px > px-6 sekcji, stad overflow-x-clip na sekcji (bez poziomego scrolla na mobile) */}
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-[40px] blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(187,255,0,0.14), transparent 65%)',
            }}
          />
          <div className="snowcap relative glass rounded-hero px-8 py-14 md:px-14 md:py-16 text-center">
            <SectionEyebrow icon={Rocket} className="text-white/50">{t('eyebrow')}</SectionEyebrow>
            <h2 className="font-display text-3xl md:text-4xl text-white leading-snug mb-6">
              {t('text')}
            </h2>
            <SectionLead tone="dark" className="mb-8 md:mb-10">
              {t('subtitle')}
            </SectionLead>
            <InvertDotButton
              href={startHref(locale)}
              className="sheen inline-block bg-accent text-black text-sm font-semibold px-10 py-4 rounded-full"
              location="cta_banner"
              locale={locale}
            >
              {t('button')}
            </InvertDotButton>
          </div>
          {/* Lampki motywu swiatecznego (widoczne tylko pod html[data-festive]).
              Po karcie w DOM, zeby lezaly nad szklem i czapa sniegu. inset-x-8 =
              promien karty (32px): kabel zaczyna sie tam, gdzie konczy sie
              zaokraglenie rogu; top-1 chowa kabel w zaspie na krawedzi */}
          <ChristmasLights className="festive-only absolute inset-x-8 top-1" />
        </div>
      </ScrollReveal>
    </section>
  );
}
