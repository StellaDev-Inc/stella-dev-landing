'use client';

import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {canvasAt, canvasDirectory, videoCase} from '@/lib/upserveDemo';
import styles from './PolsonStory.module.css';

const initial = canvasAt(videoCase.bookmarks[0].step);
const labels = ['script', 'generate', 'progress'] as const;

export default function PolsonStory() {
  const t = useTranslations('PolsonStory');
  const canvas = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const [stepId, setStepId] = useState<string | null>(videoCase.bookmarks[0].id);

  useEffect(() => {
    function onPosition(event: MessageEvent) {
      if (event.origin !== window.location.origin || !canvas.current?.contentWindow ||
          event.source !== canvas.current.contentWindow || event.data?.type !== 'video-canvas-position') return;
      ready.current = true;
      setStepId(typeof event.data.id === 'string' ? event.data.id : null);
    }
    window.addEventListener('message', onPosition);
    return () => window.removeEventListener('message', onPosition);
  }, []);

  function jump(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (!ready.current || !canvas.current?.contentWindow || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    canvas.current.contentWindow.postMessage({type: 'video-canvas-jump', id}, window.location.origin);
  }

  return <section id="polson" className={styles.story} aria-labelledby="polson-story-title">
    <div className="shell">
      <div className={styles.intro}>
        <div>
          <p className={'section-label ' + styles.kicker}>{t('label')}</p>
          <h2 id="polson-story-title" lang="en">Polson</h2>
        </div>
        <div className={styles.lede}>
          <p>{t('intro')}</p>
          <nav aria-label={t('serviceLinks')}>
            <a href="https://pols-on.app/">{t('polsonLink')} ↗</a>
            <a href="#upserve">{t('upserveLink')} ↑</a>
          </nav>
        </div>
      </div>
      <div className={styles.caseHeading}>
        <p className="section-label">{t('caseLabel')}</p>
        <h3 id="video-case-title">{t('caseTitle')}</h3>
        <p className={styles.introduction}>{t('canvas.hint')}</p>
      </div>
      <section id="upserve-demo" className={styles.viewer} aria-labelledby="video-case-title">
        <div className={styles.workspace}>
          <div className={styles.toolbar}>
            <Image unoptimized src={canvasDirectory + 'polson-logo.svg'} alt="Polson" width={79} height={17} />
            <span className={styles.exampleName}>{t('canvas.project')}</span>
            <a className={styles.open} href={initial} target="_blank" rel="noreferrer" onClick={event => {
              const current = canvas.current?.contentWindow?.location.href;
              if (current?.startsWith(window.location.origin + canvasDirectory)) event.currentTarget.href = current;
            }}>{t('canvas.open')} ↗</a>
          </div>
          <nav className={styles.bookmarks} aria-label={t('canvas.bookmarks')}>
            {videoCase.bookmarks.map((mark, index) => <a key={mark.id} href={canvasAt(mark.step)}
              target="upserve-video-canvas" aria-current={stepId === mark.id ? 'step' : undefined}
              onClick={event => jump(event, mark.id)}>{t('canvas.' + labels[index])}</a>)}
          </nav>
          <div className={styles.canvasViewport}>
            <iframe ref={canvas} name="upserve-video-canvas" loading="lazy" src={initial} title={t('canvas.frameTitle')} />
          </div>
        </div>
        <p className={styles.localReview}>{t('canvas.review')}</p>
        <details className={styles.code}>
          <summary>{t('canvas.source')}</summary>
          <p>{videoCase.file}</p>
          <pre><code>{videoCase.binding}</code></pre>
        </details>
      </section>
    </div>
  </section>;
}
