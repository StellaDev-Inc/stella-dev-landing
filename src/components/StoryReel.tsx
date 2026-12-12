'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {UPSERVE_ENTERPRISE_URL, UPSERVE_SIGNUP_URL} from '@/lib/upserve';
import {caseStops, spreadPosition} from './workflowPlateMotion';
import WorkflowPlate, {cases, stages, stepNumber, type Audience, type CaseId} from './WorkflowPlate';
import FilmDemo from './FilmDemo';

const motionOK = '(prefers-reduced-motion: no-preference)';
type Step = {label:string; detail:string};

export default function StoryReel({audience}: {audience:Audience}) {
  const w = useTranslations('Work');
  const t = useTranslations('Work.' + audience);
  const locale = useLocale();
  const ids = cases[audience];
  const personal = audience === 'personal';
  const actionUrl = personal ? UPSERVE_SIGNUP_URL : UPSERVE_ENTERPRISE_URL;
  const header = useRef<HTMLElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState(() => ({index:0, steps:ids.map(() => 0)}));
  const [filmStep, setFilmStep] = useState<number | null>(null);
  const jump = useRef<(i:number, s:number) => void>(()=>{});
  const jumpTo = useCallback((i:number,s=0) => jump.current(i,s),[]);
  const [reduce, setReduce] = useState(true);

  useEffect(() => {
    const runway = root.current!;
    const stage = book.current!;
    const track = strip.current!;
    const pages = Array.from(track.querySelectorAll<HTMLElement>('.mag-spread'));
    const masthead = header.current!;
    const links = Array.from(masthead.querySelectorAll<HTMLAnchorElement>('.edition-nav a'));
    const motion = matchMedia(motionOK);
    let pinned=false, inset=0, frame=0, inRange=false, offs:number[]=[];
    let stops=caseStops(ids,innerWidth,innerHeight);
    let lastIndex=-1;
    const show=(i:number,s:number)=>{
      const p=pages[i];
      p.dataset.step=String(s);
      // In the vertical layout, scrolling to another case must not hide a completed step.
      setView(old=>old.index===i && old.steps[i]===s ? old : {
        index:i, steps:old.steps.map((step, j)=>j===i?s:step)
      });
      if(lastIndex!==i){
        for(let j=0;j<pages.length;j++)pages[j].inert=pinned && j!==i;
        lastIndex=i;
        const nav=links[i]?.parentElement;
        if(nav && nav.scrollWidth>nav.clientWidth) nav.scrollLeft=links[i].offsetLeft-nav.offsetLeft-nav.clientWidth/2+links[i].offsetWidth/2;
      }
    };
    const paint=(page:HTMLElement,p:number,approach:number)=>{
      page.style.setProperty('--p',p.toFixed(4));
      const work=p*p*(3-2*p);
      page.style.setProperty('--work',work.toFixed(4));
      page.style.setProperty('--contact',Math.pow(Math.sin(p*Math.PI),4).toFixed(4));
      page.style.setProperty('--arrival',approach.toFixed(4));
    };
    function draw(){
      frame=0;
      if(!pinned || !inRange)return;
      const {index,progress,turn}=spreadPosition(inset-runway.getBoundingClientRect().top,stops);
      const nx=Math.min(index+1,pages.length-1);
      const x=offs[index]+(offs[nx]-offs[index])*turn;
      track.style.transform='translate3d('+(-x).toFixed(2)+'px,0,0)';
      for(let i=0;i<pages.length;i++) {
        const p=i===index?progress:i<index?1:0;
        paint(pages[i],p,i===index?-turn:i===nx?1-turn:0);
        pages[i].dataset.step=String(Math.min(stages(ids[i])-1,Math.floor(p*stages(ids[i]))));
      }
      const active=turn>.52?nx:index;
      show(active,active===index?Math.min(stages(ids[index])-1,Math.floor(progress*stages(ids[index]))):0);
      const fraction=(index+progress*.60+turn*.40)/pages.length;
      masthead.style.setProperty('--read-progress',String(index===pages.length-1?(index+progress)/pages.length:fraction));
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function measure(){
      const mastheadHeight=masthead.offsetHeight;
      runway.style.setProperty('--edition-head-height',mastheadHeight+'px');
      inset=parseFloat(getComputedStyle(masthead).top)+mastheadHeight;
      // A short window or enlarged text uses the flowing layout.
      const available=document.documentElement.clientHeight-inset;
      const usable=innerWidth>=320 && available>=(innerWidth<800?620:515);
      pinned=motion.matches && usable;
      setReduce(!motion.matches);
      runway.toggleAttribute('data-pinned',pinned);
      if(pinned){
        stops=caseStops(ids,stage.clientWidth,available);
        const tail=stops[stops.length-1];
        runway.style.height=Math.ceil(stage.offsetHeight+tail.offset+tail.hold)+'px';
        offs=pages.map(el=>el.offsetLeft-pages[0].offsetLeft);
        // Lower viewports and large text settings use the freely flowing edition.
        if(pages.some(p=>p.scrollHeight>p.clientHeight+3)){
          pinned=false; runway.removeAttribute('data-pinned');
        }
      }
      if(!pinned){
        runway.style.removeProperty('height'); track.style.removeProperty('transform');
        masthead.style.removeProperty('--read-progress');
        pages.forEach(p=>{p.inert=false;paint(p,Number(p.dataset.step||0)/Math.max(1,stages(p.id as CaseId)-1),0);});
      }
      lastIndex=-1;schedule();
    }
    let revealFrame = 0;
    function navigate(i:number,s:number, move=true){
      cancelAnimationFrame(revealFrame);
      const n=stages(ids[i]);
      const phase=.015 + .97*s/(n-1);
      if(pinned){
        const target=window.scrollY+runway.getBoundingClientRect().top-inset+stops[i].offset+stops[i].hold*phase;
        window.scrollTo({top:target,behavior:'instant'});inRange=true;draw();
      }else{
        paint(pages[i],s/(n-1),0);show(i,s);
        if(move)pages[i].scrollIntoView({behavior:'instant',block:'start'});
        if (s === n - 1) {
          revealFrame = requestAnimationFrame(() => {
            const action = pages[i].querySelector<HTMLElement>('.spread-actions');
            if (!pinned && action && action.getBoundingClientRect().bottom > innerHeight - 12)
              action.scrollIntoView({behavior:'instant', block:'nearest'});
          });
        }
      }
    }
    jump.current=(i,s)=>navigate(i,s,pinned || pages[i].getBoundingClientRect().top<inset-1 || pages[i].getBoundingClientRect().top>innerHeight*.72);
    const hash=()=>{
      const target=location.hash === '#plc-quality' ? 'item-master' : location.hash.slice(1);
      const i=ids.findIndex(id=>id===target);
      if(i>=0)navigate(i,0);
    };
    const io=new IntersectionObserver(([e])=>{inRange=e.isIntersecting;if(inRange)schedule();});
    io.observe(runway);
    const pagesIO=new IntersectionObserver(entries=>{
      if(pinned)return;
      const hit=entries.find(e=>e.isIntersecting);
      if(hit){const i=pages.indexOf(hit.target as HTMLElement);show(i,Number(pages[i].dataset.step||0));}
    },{rootMargin:'-20% 0px -35% 0px'});
    pages.forEach(p=>pagesIO.observe(p));
    measure();hash();
    // Pinning changes the height above downstream fragments after the browser's initial scroll.
    const initialTarget = document.querySelector<HTMLElement>(':target');
    let alignFrame = 0;
    if (initialTarget && !initialTarget.closest('.edition-run') &&
        (masthead.closest('article')?.contains(initialTarget) ||
         (runway.compareDocumentPosition(initialTarget) & Node.DOCUMENT_POSITION_FOLLOWING))) {
      alignFrame = requestAnimationFrame(() => {
        if (initialTarget.matches(':target')) initialTarget.scrollIntoView({behavior:'instant'});
      });
    }
    const headerSize=new ResizeObserver(measure);
    headerSize.observe(masthead);
    let mounted=true;
    document.fonts.ready.then(()=>{if(mounted)measure();});
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('hashchange',hash);
    motion.addEventListener('change',measure);
    return ()=>{
      mounted=false;headerSize.disconnect();io.disconnect();pagesIO.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(alignFrame);
      cancelAnimationFrame(revealFrame);
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);
      window.removeEventListener('hashchange',hash);motion.removeEventListener('change',measure);
    };
  },[ids]);

  function openFilm(s:number){
    setFilmStep(s);
    dialog.current?.showModal();
  }
  return <article id={personal?'individuals':'enterprise'} className={'workflow edition '+audience} aria-labelledby={audience+'-heading'}>
    <header ref={header} className="edition-head edition-rule">
      <div className="shell edition-rule-inner">
        <div className="edition-heading">
          <p className="section-label">{t('label')} <span>/ UpServe</span></p>
          <h3 id={audience+'-heading'}>{t('title')}</h3>
        </div>
        <nav className="edition-nav" aria-label={w('index',{audience:t('label')})}>
          {ids.map((id,i)=><a href={'#'+id} key={id} aria-current={view.index===i?'location':undefined}
            onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();history.replaceState(null,'','#'+id);jumpTo(i);}}>
            {t('cards.'+id+'.short')}</a>)}
        </nav>
      </div>
    </header>
    <div className="shell workflow-intro">
      <p>{t('intro')}</p>
      <a className="ink-link" href={actionUrl}>{t('action')} ↗</a>
    </div>
    <div ref={root} className="edition-run">
      <div ref={book} className="edition-pin">
        <div className="edition-window"><div ref={strip} className="edition-strip">
          {ids.map((id,i)=>{
            const steps:Step[]=t.raw('cards.'+id+'.steps');
            const current=view.steps[i];
            return <section className="mag-spread" key={id} id={id} data-layout={i%2?'reverse':'forward'} aria-labelledby={id+'-title'}>
              <div className="spread-copy">
                <p className="spread-topic">{t('cards.'+id+'.short')}</p>
                <h4 id={id+'-title'}>{t('cards.'+id+'.title')}</h4>
                <p className="spread-deck">{t('cards.'+id+'.caption')}</p>
                <div className="spread-steps" role="group" aria-label={w('stages',{title:t('cards.'+id+'.short')})}>
                  {steps.map((step, index) => (
                    <button key={step.label} type="button" aria-pressed={current === index}
                      aria-controls={id + '-step-detail'} onClick={() => jumpTo(i, index)}>
                      <span className="step-number" aria-hidden="true">{stepNumber(id, index)}</span>
                      <span className="step-label">{step.label}</span>
                    </button>
                  ))}
                </div>
                <p id={id + '-step-detail'} className="spread-detail">{steps[current].detail}</p>
                {id === 'video-edit' && <div className="spread-links">
                  <button type="button" onClick={() => openFilm(0)}>{w('seeScenes')} <span aria-hidden="true">↗</span></button>
                  <button type="button" onClick={() => openFilm(1)}>{w('seeEdit')} <span aria-hidden="true">↗</span></button>
                  <button type="button" onClick={() => openFilm(2)}>{w('seeCut')} <span aria-hidden="true">▷</span></button>
                  <a className="history-source" href="https://busan.mof.go.kr/ko/page.do?menuIdx=4485">{w('historySource')} ↗</a>
                </div>}
                <div className="spread-actions">
                  {id === 'item-master' &&
                    <a className="ink-link" href="#supplier-quotes">{w('manufacturing.next')} ↓</a>}
                  <a className="action-button" href={actionUrl} inert={current !== steps.length - 1}>
                    {t('cards.' + id + '.action')} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
              <div className="spread-art"><WorkflowPlate id={id} step={current}/></div>
            </section>;
          })}
        </div></div>
      </div>
    </div>
    {personal && <dialog ref={dialog} className="edition-dialog" aria-label={t('cards.video-edit.short')} onClose={()=>setFilmStep(null)}
      onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}>
      {filmStep!==null && <div className="dialog-body">
        <div className="dialog-head"><div className="dialog-tabs">
          {(t.raw('cards.video-edit.steps') as Step[]).map((s,k)=><button key={s.label} type="button" aria-pressed={k===filmStep} onClick={()=>setFilmStep(k)}>{s.label}</button>)}
        </div><button type="button" autoFocus aria-label={w('close')} onClick={()=>dialog.current?.close()}>×</button></div>
        <FilmDemo step={filmStep} visible reduced={reduce} locale={locale}/>
      </div>}
    </dialog>}
  </article>;
}
