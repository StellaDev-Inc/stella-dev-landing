import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import styles from './WorkflowPlate.module.css';

const atlas = '/assets/workflows/atlas/';
const fax = '/assets/stories/yeoul-marine-supply-rfq.png';

export const cases = {
  personal: ['video-edit','brand-inbox','blog-publishing','sales-report','research-digest'],
  enterprise: ['erp-quotation','supplier-quotes','ontology-insight','plc-quality'],
} as const;
export type CaseId = typeof cases[keyof typeof cases][number];
export type Audience = keyof typeof cases;
export const stages = (id: CaseId) => id === 'erp-quotation' ? 4 : id === 'video-edit' ? 3 : 2;

const plates: Record<CaseId, [string, string]> = {
  'video-edit':['film-reel','film-splicer'], 'brand-inbox':['brand-proof','brand-roller'],
  'blog-publishing':['blog-type','blog-proof'], 'sales-report':['sales-machine','sales-tape'],
  'research-digest':['research-loupe','research-index'], 'erp-quotation':['quote-roll','quote-gauge'],
  'supplier-quotes':['supply-stamp','supply-slips'], 'ontology-insight':['network','network-tag'],
  'plc-quality':['quality-casting','quality-lens'],
};

function Specimen({name, className}: {name: string; className: string}) {
  return <div className={className} aria-hidden="true"><Image unoptimized fill src={atlas + name + '.webp'} alt=""
    sizes="(max-width: 799px) 85vw, 52vw" draggable={false}/></div>;
}

function QuoteScene() {
  const t = useTranslations('WorkflowPlate.quote');
  return <>
    <div className={styles.fax}>
      <Specimen className={styles.faxMachine} name="fax-machine" />
      <div className={styles.faxPage}><Image fill src={fax} sizes="(max-width:799px) 38vw, 25vw" alt={t('source')} /></div>
    </div>
    <div className={styles.read}>
      <Specimen className={styles.tape} name="quote-roll" />
      <Specimen className={styles.gauge} name="quote-gauge" />
      <div className={styles.faxLine}><Image src="/assets/workflows/plates/rfq-detail.webp" alt={t('description')}
        width={529} height={110} /><i /></div>
    </div>
    <div className={styles.match}>
      <Specimen className={styles.terminal} name="erp-terminal" />
      <div className={styles.stock}><small>{t('match')}</small><strong>472015</strong><span>50 mm × 10 m · {t('quantity')}</span></div>
    </div>
    <div className={styles.reply}>
      <Specimen className={styles.tray} name="outgoing-tray" />
      <div className={styles.amount}><small>{t('reply')}</small><strong>₩18,000</strong><span>₩1,800 × 10</span></div>
    </div>
  </>;
}

export default function WorkflowPlate({id}: {id:CaseId}) {
  const w = useTranslations('Work');
  const locale = useLocale();
  return <figure className={styles.art} data-art={id} aria-label={w('art.' + id)}>
    {id === 'erp-quotation' ? <QuoteScene /> : <>
      <Specimen name={plates[id][0]} className={styles.mainObject}/>
      <Specimen name={plates[id][1]} className={styles.accessory}/>
      {id === 'video-edit' ? <div className={styles.filmStrip} aria-hidden="true">
        <div className={styles.frames}>{[1,2,3].map(n=><div key={n}><Image fill src={'/assets/workflows/busan-port/scene-' + n + '.webp'}
          alt="" sizes="150px"/><span>{n === 1 ? <><i>4s</i><b>3s</b></> : '4s'}</span></div>)}</div>
        <i className={styles.blade}/>
      </div> : <figcaption className={styles.slip}>
        <span className={styles.before}>{w('examples.' + id + '.0')}</span>
        <span className={styles.after}>{w('examples.' + id + '.1')}</span>
      </figcaption>}
    </>}
    {id === 'erp-quotation' && <figcaption className={styles.quoteLinks}>
      <a href={fax}>{w('faxOriginal')} ↗</a><a href={'/assets/workflows/quote-line-'+locale+'.pdf'}>{w('quoteResult')} ↗</a>
    </figcaption>}
  </figure>;
}
