'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/navigation';

export default function LanguageSelector() {
  const locale = useLocale();
  const next = locale === 'en' ? 'ko' : 'en';
  const t = useTranslations('LanguageSelector');
  return <Link className="language-link" href={usePathname()} locale={next} hrefLang={next} lang={next}
    aria-label={next === 'en' ? t('english') : t('korean')}>
    {next === 'en' ? 'EN' : '한국어'}
  </Link>;
}
