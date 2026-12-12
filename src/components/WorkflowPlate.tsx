import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import styles from './WorkflowPlate.module.css';

const atlas = '/assets/workflows/atlas/';
const fax = '/assets/stories/yeoul-marine-supply-rfq.png';

export const cases = {
  personal: ['video-edit','brand-inbox','blog-publishing','sales-report','research-digest'],
  enterprise: ['item-master','supplier-quotes','erp-quotation','ontology-insight'],
} as const;
export type CaseId = typeof cases[keyof typeof cases][number];
export type Audience = keyof typeof cases;
export const stages = (id: CaseId) => id === 'erp-quotation' ? 4 : id === 'video-edit' ? 3 : 2;

// The two manufacturing spreads follow the same order from item matching to purchase.
export const stepNumber = (id: CaseId, index: number) =>
  String(index + (id === 'supplier-quotes' ? 3 : 1)).padStart(2, '0');

const plates: Record<Exclude<CaseId, 'item-master' | 'supplier-quotes' | 'erp-quotation'>, [string, string]> = {
  'video-edit':['film-reel','film-splicer'], 'brand-inbox':['brand-proof','brand-roller'],
  'blog-publishing':['blog-type','blog-proof'], 'sales-report':['sales-machine','sales-tape'],
  'research-digest':['research-loupe','research-index'],
  'ontology-insight':['network','network-tag'],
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

type Sheet = {
  title: string;
  rows: [string, string][];
  result: [string, string];
};

function ManufacturingSheet({id, step}: {id: 'item-master' | 'supplier-quotes'; step: number}) {
  const t = useTranslations('Work.manufacturing');
  const master = id === 'item-master';
  const page = master ? (step === 0 ? 'master' : 'bom') : (step === 0 ? 'stock' : 'order');
  const sheet: Sheet = t.raw('sheets.' + page);
  return <>
    <Specimen name={master ? 'quality-casting' : 'supply-stamp'} className={styles.specimen} />
    <figcaption className={styles.sheet} data-sheet={page}>
      <div className={styles.folio}>
        <span>{t('sample')}</span>
        <span>{stepNumber(id, step)} / 04</span>
      </div>
      <strong>{sheet.title}</strong>
      <dl>
        {sheet.rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        <div className={styles.total}><dt>{sheet.result[0]}</dt><dd>{sheet.result[1]}</dd></div>
      </dl>
    </figcaption>
  </>;
}

export default function WorkflowPlate({id, step}: {id:CaseId; step:number}) {
  const w = useTranslations('Work');
  const locale = useLocale();
  return <figure className={styles.art} data-art={id} aria-label={w('art.' + id)}>
    {id === 'item-master' || id === 'supplier-quotes' ? <ManufacturingSheet id={id} step={step}/> :
    id === 'erp-quotation' ? <QuoteScene /> : <>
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
