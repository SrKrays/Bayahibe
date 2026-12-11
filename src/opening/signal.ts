/**
 * Aviso "terminó la apertura de telón": el hero espera esta promesa para arrancar.
 * Si no hay apertura (entrada con #ancla), se resuelve enseguida.
 */
let resolveOpening!: () => void;

export const openingDone = new Promise<void>((r) => {
  resolveOpening = r;
});

export const finishOpening = () => resolveOpening();
