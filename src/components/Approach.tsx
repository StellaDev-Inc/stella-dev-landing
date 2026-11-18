import {useTranslations} from 'next-intl';

export default function Approach() {
  const t=useTranslations('Approach');
  return <section id="vision" className="approach" aria-labelledby="approach-title">
    <div className="shell approach-grid">
      <p className="section-label">{t('label')}</p>
      <div className="approach-essay">
        <h2 id="approach-title">{t('title')}</h2>
        <div className="approach-notes">
          <p>{t('design')}</p>
          <p>{t('growth')}</p>
        </div>
      </div>
    </div>
  </section>;
}
