import {useLocale, useTranslations} from 'next-intl';
import {StellaLockup} from './Logo';
import {UPSERVE_APP_STORE_URL, UPSERVE_PLAY_STORE_URL, UPSERVE_PRICING_URL, UPSERVE_SIGNUP_URL, UPSERVE_URL, upserveDocsUrl} from '@/lib/upserve';

export default function Footer() {
  const t=useTranslations('Footer');
  const locale=useLocale();
  const links=[
    ['https://pols-on.app/','Polson'],[UPSERVE_URL,'UpServe'],[UPSERVE_SIGNUP_URL,t('upserveStart')],[UPSERVE_PRICING_URL,t('upservePricing')],
    [upserveDocsUrl(locale),t('upserveDocs')],[UPSERVE_APP_STORE_URL,'App Store'],[UPSERVE_PLAY_STORE_URL,'Google Play']
  ];
  return <footer className="site-footer">
    <div className="shell">
      <div className="footer-top"><a href="#company" aria-label="StellaDev"><StellaLockup frame="#f4f4f2" prism="#aaa" /></a>
        <nav aria-label={t('services')}>{links.map(([href,label])=><a key={href} href={href}>{label}</a>)}</nav>
      </div>
      <div className="legal">
        <span>{t('legalName')}</span><span>{t('ceo')}</span><span>{t('businessRegistration')}</span><span>{t('address')}</span>
        <a href="mailto:support@stella-dev.org">support@stella-dev.org</a>
      </div>
      <p className="copyright">© {new Date().getFullYear()} StellaDev. {t('copyright')}</p>
    </div>
  </footer>;
}
