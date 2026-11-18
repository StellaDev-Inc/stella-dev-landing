import {useTranslations} from 'next-intl';
import StoryReel from './StoryReel';

export default function Services() {
  const t = useTranslations('Work');
  return <section id="services" className="work" aria-labelledby="work-title">
    <div className="platform-mast">
      <div className="shell platform-mast-inner">
        <div><p className="section-label">{t('platform')}</p><h2 id="work-title">UpServe</h2></div>
        <div className="platform-note">
          <p>{t('intro')}</p>
          <nav aria-label={t('paths')}><a href="#individuals">{t('personal.label')} ↓</a><a href="#enterprise">{t('enterprise.label')} ↓</a></nav>
        </div>
      </div>
    </div>
    <StoryReel audience="personal" />
    <StoryReel audience="enterprise" />
  </section>;
}
