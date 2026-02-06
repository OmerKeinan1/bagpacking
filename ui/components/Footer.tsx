'use client';

import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import LanguageToggle from './LanguageToggle';

export default function Footer() {
  const t = useTranslations('footer');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between text-sm text-gray-500">
        <p className="text-center sm:text-left">{t('copyright', { year: currentYear })}</p>
        <nav className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          <Link href="/privacy" className="hover:text-gray-700 transition-colors">
            {t('privacyPolicy')}
          </Link>
          <Link href="/terms" className="hover:text-gray-700 transition-colors">
            {t('termsOfService')}
          </Link>
          <a href="mailto:omerkeinan8@gmail.com" className="hover:text-gray-700 transition-colors">
            {t('contactMe')}
          </a>
          <a href="https://linkedin.com/in/omer-k-37a08293" target="_blank" rel="noopener noreferrer" className="hover:text-gray-700 transition-colors">
            {t('linkedin')}
          </a>
          <LanguageToggle />
        </nav>
      </div>
    </footer>
  );
}
