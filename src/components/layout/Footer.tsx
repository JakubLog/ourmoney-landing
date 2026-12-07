import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Instagram, Mail } from 'lucide-react';
import { CopyEmail } from '@/components/ui/CopyEmail';
import { AppStoreBadge } from '@/components/ui/AppStoreBadge';
import { SantaHat } from '@/components/ui/Logo';

export async function Footer() {
  const t = await getTranslations('Navigation');
  const tFooter = await getTranslations('Footer');

  const links = [
    { href: '/kalkulator', label: t('calculator') },
    { href: '/o-nas', label: t('about') },
    { href: '/blog', label: t('blog') },
    { href: '/co-nowego', label: t('whatsNew') },
    { href: '/kontakt', label: t('contact') },
    { href: '/regulamin', label: t('terms') },
    { href: '/polityka-prywatnosci', label: t('privacy') },
  ] as const;

  return (
    <footer className="bg-dark text-white py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Top: logo + contact */}
        <div className="flex items-center justify-between pb-8 border-b border-white/10">
          <Link href="/" aria-label="OurMoney" className="relative">
            <Image
              src="/ourmoney-logo-hero.svg"
              alt="OurMoney"
              title="OurMoney"
              width={100}
              height={17}
              className="h-[17px] w-auto opacity-80 hover:opacity-100 transition-opacity"
              unoptimized
            />
            {/* Czapka na <img> logo: nakladka w tym samym viewBox i wysokosci
                co plik SVG, wiec wspolrzedne SantaHat pasuja 1:1 */}
            <svg
              viewBox="0 0 133.641 23.261"
              overflow="visible"
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-[17px] w-auto"
            >
              <SantaHat />
            </svg>
          </Link>

          {/* Pole klikniecia min. 44px (h-11) - wczesniej sama ikona 15-18px */}
          <div className="flex items-center gap-2">
            {/* Na mobile adres jest ukryty (sm:inline) i w przycisku zostaje sama
                ikona - bez aria-label przycisk nie ma nazwy dostepnej */}
            <CopyEmail
              email={tFooter('email')}
              aria-label={tFooter('copyEmailLabel', { email: tFooter('email') })}
              className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/10 text-sm text-white/70 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white sm:px-4"
            >
              <Mail size={16} />
              <span className="hidden sm:inline">{tFooter('email')}</span>
            </CopyEmail>
            <a
              href={tFooter('instagram')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white"
              aria-label="Instagram"
            >
              <Instagram size={18} />
            </a>
          </div>
        </div>

        {/* Nav links */}
        <nav className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-6 gap-y-3 py-8 border-b border-white/10">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Bottom: na mobile odznaka nad copyrightem, od sm w jednym rzedzie */}
        <div className="mt-6 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/50">{tFooter('copyright')}</p>
          <AppStoreBadge location="footer_app_store" className="inline-block shrink-0" />
        </div>
      </div>
    </footer>
  );
}
