import {useTranslations} from 'next-intl';
import {UPSERVE_ENTERPRISE_URL} from '@/lib/upserve';

export default function Contact() {
  const t=useTranslations('Contact');
  return <section id="contact" className="contact" aria-labelledby="contact-title">
    <div className="shell">
      <p className="section-label">{t('label')}</p>
      <h2 id="contact-title">{t('title')}</h2>
      <p className="contact-lede">{t('intro')}</p>
      <div className="contact-actions">
        <a className="contact-email" href="mailto:support@stella-dev.org">support@stella-dev.org <span aria-hidden="true">↗</span></a>
        <a className="quiet-link" href={UPSERVE_ENTERPRISE_URL}>{t('consult')} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}
