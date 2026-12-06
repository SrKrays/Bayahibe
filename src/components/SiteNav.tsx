/**
 * Barra superior fija: transparente sobre el hero y sólida al bajar.
 * Así el idioma y "Colaborar" quedan siempre a mano.
 */
import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { DonateButton } from './Donate';
import LanguageToggle from './LanguageToggle';
import './siteNav.css';

export default function SiteNav() {
  const { t } = useLanguage();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-nav${solid ? ' is-solid' : ''}`}>
      {/* logo oficial, tal cual: va sobre una placa blanca para que se lea sobre la foto */}
      <a href="#" className="site-nav__logo">
        <img src="/brand/logo-mi-casa-mi-mar.png" alt="Mi casa, mi mar" width="390" height="401" />
      </a>
      <nav className="site-nav__links" aria-label={t('Secciones')}>
        <a href="#objetivo">{t('El objetivo')}</a>
        <a href="#idea">{t('La idea')}</a>
        <a href="#programa">{t('Cómo lo hacemos')}</a>
        <a href="#sumate">{t('Súmate')}</a>
      </nav>
      <div className="site-nav__actions">
        <LanguageToggle />
        <DonateButton variant="nav" />
      </div>
    </header>
  );
}
