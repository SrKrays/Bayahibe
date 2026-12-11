/**
 * El logo "Mi casa, mi mar" se dibuja en el hero y después vuela a la barra de arriba.
 * Mientras tanto, el logo de la barra espera escondido (clase `logo-pending` en <html>,
 * la pone index.html antes de que cargue el JS). `landLogo()` lo muestra y avisa al resto
 * (ej. el cartel "Read in English" espera a que el logo aterrice).
 */
let resolveLanded!: () => void;

export const logoLanded = new Promise<void>((r) => {
  resolveLanded = r;
});

export function landLogo() {
  document.documentElement.classList.remove('logo-pending');
  resolveLanded();
}
