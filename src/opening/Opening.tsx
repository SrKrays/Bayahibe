/**
 * Apertura de telón (pedido del cliente): antes del hero aparece el logo
 * "Mi casa, mi mar" grande en el centro, el telón se abre y el logo vuela
 * hasta su lugar en la barra de arriba. Recién ahí arranca la animación del hero.
 *
 * - El logo es el archivo original, sin tocar: en el centro va en su color
 *   y mientras vuela pasa a la versión en negativo (el mismo filtro CSS que la barra).
 * - Segunda visita en la misma sesión: versión corta. Con "reducir movimiento": solo fundido.
 * - Se salta con clic, toque, Escape/Enter/Espacio o el botón "Saltar".
 * - Si se entra con un #ancla (ej. /#sumate), no hay apertura.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useLanguage } from '../i18n/LanguageContext';
import { finishOpening } from './signal';
import './opening.css';

const SEEN_KEY = 'mcmm-opening-visto';
/** ¿Ya vio la apertura en esta sesión? Se lee una sola vez por carga de página. */
const SEEN = (() => {
  try {
    const seen = sessionStorage.getItem(SEEN_KEY) === '1';
    sessionStorage.setItem(SEEN_KEY, '1');
    return seen;
  } catch {
    return false; // modo privado: da igual
  }
})();
const NEGATIVE = 'brightness(0) invert(1) drop-shadow(0px 2px 8px rgba(0,0,0,0.45))';
const ORIGINAL = 'brightness(1) invert(0) drop-shadow(0px 2px 8px rgba(0,0,0,0))';

export default function Opening() {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  // la clase la pone index.html antes de que cargue el JS (sin parpadeo)
  const [active, setActive] = useState(() => document.documentElement.classList.contains('is-opening'));

  useEffect(() => {
    if (!active) {
      finishOpening();
      return;
    }
    const root = rootRef.current!;
    const logo = logoRef.current!;
    const html = document.documentElement;

    const seen = SEEN;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const end = () => {
      finishOpening();
      html.classList.remove('is-opening');
      setActive(false);
    };

    /** Lleva el logo del centro al lugar exacto del logo de la barra. */
    const flightTo = () => {
      const target = document.querySelector<HTMLImageElement>('.site-nav__logo img');
      if (!target) return { x: 0, y: -window.innerHeight * 0.4, scale: 0.3 };
      // el logo está centrado en la pantalla: medimos sin sus transformaciones
      // (así da bien aunque se salte la apertura a mitad de la entrada)
      const r = root.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      return {
        x: b.left + b.width / 2 - (r.left + r.width / 2),
        y: b.top + b.height / 2 - (r.top + r.height / 2),
        scale: b.height / logo.offsetHeight,
      };
    };

    const ctx = gsap.context(() => {
      let flight: ReturnType<typeof flightTo> | undefined;
      const tl = gsap.timeline({ onComplete: end });
      tlRef.current = tl;

      if (reduced) {
        tl.fromTo(logo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
          .to({}, { duration: 0.8 })
          .add(finishOpening)
          .to(root, { autoAlpha: 0, duration: 0.5 });
        return;
      }

      const k = seen ? 0.6 : 1; // la segunda vez, más corta
      tl.set(logo, { filter: ORIGINAL })
        // 1) el logo aparece en el centro, sobre el telón
        .fromTo(
          logo,
          { autoAlpha: 0, scale: 0.9, y: 18 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.9 * k, ease: 'power3.out' },
          0.15,
        )
        .fromTo('.opening__line', { scaleX: 0 }, { scaleX: 1, duration: 0.8 * k, ease: 'power2.inOut' }, 0.45 * k)
        .to({}, { duration: seen ? 0.3 : 0.75 })
        .addLabel('open')
        // 2) se abre el telón (dos paños hacia los costados)
        .to(['.opening__line', '.opening__skip'], { autoAlpha: 0, duration: 0.3 }, 'open')
        .to('.opening__panel--l', { boxShadow: '18px 0 40px -10px rgba(11, 20, 22, 0.35)', duration: 0.5 }, 'open+=0.3')
        .to(
          '.opening__panel--r',
          { boxShadow: '-18px 0 40px -10px rgba(11, 20, 22, 0.35)', duration: 0.5 },
          'open+=0.3',
        )
        .to('.opening__panel--l', { xPercent: -106, duration: 1.15 * k + 0.2, ease: 'power3.inOut' }, 'open')
        .to('.opening__panel--r', { xPercent: 106, duration: 1.15 * k + 0.2, ease: 'power3.inOut' }, 'open')
        // 3) el logo vuela a la barra y pasa a su versión en negativo
        // (el destino se mide recién al despegar, por si cambió el tamaño de la ventana)
        .to(
          logo,
          {
            x: () => (flight ??= flightTo()).x,
            y: () => (flight ??= flightTo()).y,
            scale: () => (flight ??= flightTo()).scale,
            filter: NEGATIVE,
            duration: 1.1 * k + 0.2,
            ease: 'power3.inOut',
            immediateRender: false,
          },
          'open+=0.1',
        )
        // el hero arranca con el telón a medio abrir: todo fluye sin cortes
        .add(finishOpening, 'open+=0.45');
    }, root);

    // saltar: va directo al final
    const skip = () => {
      const tl = tlRef.current;
      if (tl && tl.progress() < 1) tl.progress(1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip();
    };
    root.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', onKey);

    return () => {
      root.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', onKey);
      ctx.revert();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div ref={rootRef} className="opening" aria-label="Mi casa, mi mar">
      <div className="opening__panel opening__panel--l" aria-hidden="true" />
      <div className="opening__panel opening__panel--r" aria-hidden="true" />
      <div className="opening__center">
        <img
          ref={logoRef}
          className="opening__logo"
          src="/brand/logo-mi-casa-mi-mar.png"
          alt="Mi casa, mi mar"
          width="390"
          height="401"
          decoding="sync"
        />
        <span className="opening__line" aria-hidden="true" />
      </div>
      <button type="button" className="opening__skip">
        {t('Saltar')}
      </button>
    </div>
  );
}
