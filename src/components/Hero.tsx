import {useTranslations} from 'next-intl';
import localFont from 'next/font/local';
import {UPSERVE_ENTERPRISE_URL} from '@/lib/upserve';
import OrbitalSky from './OrbitalSky';

const headline = localFont({
  src: '../app/fonts/NanumMyeongjo-hero.woff2',
  weight: '700',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});

export default function Hero() {
  const t = useTranslations('Hero');
  return <section className="opening" id="company" aria-labelledby="opening-title">
    <OrbitalSky />
    <div className="opening-heading shell">
      <p className="opening-motto" lang="en">Think. Build. Innovate.</p>
      <h1 id="opening-title" className={headline.className}>{t('title')}</h1>
    </div>
    <div className="opening-summary shell">
      <p className="opening-intro">{t('intro')}</p>
      <nav className="opening-links" aria-label={t('contents')}>
        <a className="action-button" href={UPSERVE_ENTERPRISE_URL}>{t('consult')} <span aria-hidden="true">↗</span></a>
        <a className="opening-examples" href="#upserve">{t('examples')} <span aria-hidden="true">↓</span></a>
      </nav>
    </div>
  </section>;
}
