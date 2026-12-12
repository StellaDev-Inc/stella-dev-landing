'use client';

import Image from 'next/image';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {useTranslations} from 'next-intl';

const folder = '/assets/workflows/busan-port';
const finalFile = (locale: string) => folder + '/busan-harbor-' + (locale === 'en' ? 'en' : 'ko') + '.mp4';

type PlayerProps = {
  file: string;
  poster: string;
  label: string;
  active: boolean;
  preview: boolean;
  auto: boolean;
  mobileFile?: string;
  mobilePoster?: string;
};

const mobileQuery = '(max-width: 799px)';
function subscribeViewport(notify: () => void) {
  const viewport = matchMedia(mobileQuery);
  viewport.addEventListener('change', notify);
  return () => viewport.removeEventListener('change', notify);
}
const isMobile = () => matchMedia(mobileQuery).matches;
const serverViewport = () => false;

function Player({file, poster, label, active, preview, auto, mobileFile, mobilePoster}: PlayerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const t = useTranslations('WorkflowPlate.film');
  const mobile = useSyncExternalStore(subscribeViewport, isMobile, serverViewport);
  const src = mobile && mobileFile ? mobileFile : file;
  useEffect(() => {
    const video = ref.current;
    if (!video || failed) return;
    function sync() {
      if (!video) return;
      if (!active || document.hidden) video.pause();
      else if (preview && auto && video.paused && !video.ended) void video.play().catch(() => {});
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); };
  }, [active, auto, preview, failed, src]);

  return <div className="film-player">
    <video ref={ref} aria-label={label} controls muted={preview} playsInline
      src={src} preload={preview ? 'none' : 'metadata'} poster={mobile && mobilePoster ? mobilePoster : poster} onLoadedData={() => setFailed(false)}
      onError={event => { if (event.currentTarget.error) setFailed(true); }} />
    {failed && <a className="film-fallback" href={src}>{t('openFile')} ↗</a>}
  </div>;
}

export default function FilmDemo({step, visible, reduced, locale}: {step: number; visible: boolean; reduced: boolean; locale: string}) {
  const t = useTranslations('WorkflowPlate.film');
  const [selected, setSelected] = useState(0);
  const [picked, setPicked] = useState(false);
  const labels: string[] = t.raw('scenes');
  const editor = folder + '/editor-' + (locale === 'en' ? 'en' : 'ko');
  return <div className="film-demo">
    {step === 0 ? <div className="film-sources">
      {labels.map((label, i) => {
        const path = folder + '/scene-' + (i + 1);
        return <figure key={label} className="film-source">
          <div className="film-cell">
            {selected === i ? <Player file={path + '.mp4'} poster={path + '.webp'} label={label}
              active={visible} preview auto={picked || !reduced} />
              : <button type="button" aria-label={t('playScene', {name:label})} onClick={() => {setPicked(true); setSelected(i);}}>
                  <Image fill src={path + '.webp'} alt="" sizes="(max-width: 799px) 28vw, 18vw" />
                  <span aria-hidden="true">▶</span>
                </button>}
          </div>
          <figcaption>{label} <small>4s</small></figcaption>
        </figure>;
      })}
    </div> : step === 1 ? <div className="film-editor">
      <Player key={editor} file={editor + '.mp4'} mobileFile={editor + '-mobile.mp4'} mobilePoster={editor + '-mobile.webp'} poster={editor + '.webp'}
        label={t('editor')} active={visible} preview auto={!reduced} />
    </div> : <div className="film-result">
      <Player key="final" file={finalFile(locale)} poster={folder + '/scene-1.webp'}
        label={t('playFinal')} active={visible} preview={false} auto={false} />
    </div>}
    <div className="film-credit"><strong>{t.raw('captions')[step]}</strong>
      <span>{step === 2 ? '00:11' : step === 1 ? t('capture') : t('format')}</span></div>
    <noscript><a href={finalFile(locale)}>{t('playFinal')}</a></noscript>
  </div>;
}
