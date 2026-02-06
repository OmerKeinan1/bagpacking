'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';

export default function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const nextLocale = locale === 'en' ? 'he' : 'en';
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <button
      onClick={toggleLocale}
      className="px-3 py-1 text-sm font-semibold rounded-md hover:bg-gray-100 transition-colors"
      aria-label={`Switch to ${locale === 'en' ? 'Hebrew' : 'English'}`}
    >
      {locale === 'en' ? 'עב' : 'EN'}
    </button>
  );
}
