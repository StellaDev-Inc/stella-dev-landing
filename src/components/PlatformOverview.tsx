import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import styles from './PlatformOverview.module.css';

type Description = {name: string; description: string};
type Portal = {industry: string; task: string; columns: string[]; rows: string[][]};

function BrowserBar({label}: {label: string}) {
  return <div className={styles.browserBar}>
    <span className={styles.windowDots} aria-hidden="true"><i /><i /><i /></span>
    <span>{label}</span>
  </div>;
}

export default function PlatformOverview() {
  const t = useTranslations('PlatformOverview');
  const work = useTranslations('Work');
  const capabilities: Description[] = t.raw('capabilities');
  const locale = useLocale();
  const webScreen = `/assets/platform/team-web-${locale}.webp`;
  const mobileScreen = `/assets/platform/team-mobile-${locale}.webp`;
  const portals: Portal[] = t.raw('portals');
  const departments: Description[] = t.raw('departments');

  return (
    <section id="services" aria-labelledby="work-title" className="platform-mast">
      <div className="shell platform-mast-inner">
        <div>
          <p className="section-label">{work('platform')}</p>
          <h2 id="work-title">UpServe</h2>
        </div>
        <div className="platform-note">
          <p>{work('intro')}</p>
          <nav aria-label={work('paths')}>
            <a href="#individuals">{t('personalLink')} ↓</a>
            <a href="#enterprise">{t('enterpriseLink')} ↓</a>
          </nav>
        </div>
      </div>
      <div id="enterprise-portals" className={`shell ${styles.diagram}`}>
        <div className={styles.foundation}>
          <h3>{t('platform')}</h3>
          <dl className={styles.capabilities}>
            {capabilities.map(({name, description}) => (
              <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
            ))}
          </dl>
        </div>
        <fieldset className={styles.pathPicker}>
          <legend className="sr-only">{work('paths')}</legend>
          <label>
            <input className="sr-only" type="radio" name="platform-path" aria-controls="personal-overview" defaultChecked />
            <span>{t('personalTitle')}</span>
          </label>
          <label>
            <input className={`sr-only ${styles.enterpriseChoice}`} type="radio" name="platform-path" aria-controls="enterprise-overview" />
            <span>{t('enterpriseTitle')}</span>
          </label>
        </fieldset>
        <div className={styles.branches}>
          <section id="personal-overview" className={styles.branch} aria-labelledby="personal-path">
            <h3 id="personal-path">{t('personalTitle')}</h3>
            <p className={styles.lede}>{t('personalIntro')}</p>
            <figure>
              <div className={styles.devices}>
                <a className={styles.webDevice} href={webScreen} target="_blank" rel="noreferrer" aria-label={t('openWeb')}>
                  <BrowserBar label="upserve.app" />
                  <Image unoptimized src={webScreen} width={1545} height={1005} alt={t('webAlt')} />
                </a>
                <a className={styles.phone} href={mobileScreen} target="_blank" rel="noreferrer" aria-label={t('openMobile')}>
                  <Image unoptimized src={mobileScreen} width={660} height={1394} alt={t('mobileAlt')} />
                </a>
              </div>
              <figcaption className={styles.caption}>{t('teamCaption')}</figcaption>
            </figure>
          </section>
          <section id="enterprise-overview" className={styles.branch} aria-labelledby="enterprise-path">
            <h3 id="enterprise-path">{t('enterpriseTitle')}</h3>
            <p className={styles.lede}>{t('enterpriseIntro')}</p>
            <figure>
              <div className={styles.portalWindows}>
                {portals.map(({industry, task, columns, rows}) => (
                  <section className={styles.portal} key={industry} aria-label={`${industry} · ${task}`}>
                    <BrowserBar label={industry} />
                    <div className={styles.portalBody}>
                      <h4>{task}</h4>
                      <table aria-label={`${industry} · ${task}`}>
                        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
                        <tbody>{rows.map(row => (
                          <tr key={row[0]}>{row.map((value, i) => <td key={columns[i]}>{value}</td>)}</tr>
                        ))}</tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </div>
              <figcaption className={styles.caption}>{t('note')}</figcaption>
            </figure>
            <details className={styles.departments}>
              <summary>{t('expand')}</summary>
              <p>{t('reuse')}</p>
              <dl>{departments.map(({name, description}) => (
                <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
              ))}</dl>
            </details>
          </section>
        </div>
      </div>
    </section>
  );
}
