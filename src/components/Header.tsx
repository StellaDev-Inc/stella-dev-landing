'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import LanguageSelector from './LanguageSelector';
import {StellaLockup} from './Logo';

export default function Header() {
  const t = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    header.current?.querySelector<HTMLAnchorElement>('#main-nav a')?.focus({preventScroll:true});
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    const desktop = window.matchMedia('(min-width: 800px)');
    const close = () => setOpen(false);
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  return <header ref={header} className="site-header">
    <div className="shell header-inner">
      <a href="#company" aria-label="StellaDev" onClick={() => setOpen(false)}><StellaLockup frame="#f4f4f2" prism="#aaa" /></a>
      <nav id="main-nav" className={open ? 'main-nav open' : 'main-nav'} aria-label={t('menu')}>
        {(['vision','upserve','enterprise','polson','contact'] as const).map(id =>
          <a key={id} href={'#' + id} onClick={() => setOpen(false)}>{t(id)}</a>)}
      </nav>
      <div className="header-actions">
        <LanguageSelector />
        <button ref={toggle} type="button" className="menu-toggle" onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="main-nav" aria-label={t('menu')}>
          <span aria-hidden="true">{open ? '×' : '☰'}</span>
        </button>
      </div>
    </div>
  </header>;
}
