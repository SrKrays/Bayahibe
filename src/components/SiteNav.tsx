/**
 * Barra superior fija: transparente sobre el hero y sólida al bajar.
 * Así el idioma y "Colaborar" quedan siempre a mano.
 * En celular (≤1080 px) los links van a un menú de pantalla completa (botón ☰).
 */
import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { DonateButton } from './Donate';
import LanguageToggle from './LanguageToggle';
import './siteNav.css';

const LINKS = [
  { href: '#objetivo', label: 'El objetivo', num: '01' },
  { href: '#idea', label: 'La idea', num: '02' },
  { href: '#programa', label: 'Cómo lo hacemos', num: '03' },
  { href: '#sumate', label: 'Súmate', num: '04' },
];

export default function SiteNav() {
  const { t } = useLanguage();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // menú abierto: sin scroll de fondo, y se cierra con Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`site-nav${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <a href="#" className="site-nav__logo" onClick={() => setOpen(false)}>
        <img src="/brand/logo-mi-casa-mi-mar.png" alt="Mi casa, mi mar" width="390" height="401" />
      </a>
      <nav className="site-nav__links" aria-label={t('Secciones')}>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {t(l.label)}
          </a>
        ))}
      </nav>
      <div className="site-nav__actions">
        <LanguageToggle />
        <DonateButton variant="nav" />
        <button
          type="button"
          className="site-nav__burger"
          aria-label={open ? t('Cerrar menú') : t('Abrir menú')}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* menú de celular */}
      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label={t('Secciones')}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              <span>{l.num}</span>
              {t(l.label)}
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot" onClick={() => setOpen(false)}>
          <DonateButton variant="large" />
        </div>
      </div>
    </header>
  );
}
