"""
Calca el contorno del logo "Mi casa, mi mar" para la animación "dibujada" del hero.
El logo NO se modifica: estos trazos sólo sirven de contorno que se dibuja antes
de que la "tinta" revele el PNG original.  Uso: python3 scripts/trace-logo.py
Genera src/hero/logoPaths.ts
"""
import math
import cv2
import numpy as np

SRC = 'public/brand/logo-mi-casa-mi-mar.png'
OUT = 'src/hero/logoPaths.ts'
CENTER = (243, 150)  # centro aproximado del espiral

im = cv2.imread(SRC, cv2.IMREAD_UNCHANGED)
H, W = im.shape[:2]
mask = (im[:, :, 3] > 127).astype(np.uint8)
contours, hier = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
hier = hier[0]


def to_d(c):
    c = cv2.approxPolyDP(c, 0.55, True).reshape(-1, 2)
    if len(c) < 3:
        return ''
    pts = ' '.join(f'{x} {y}' for x, y in c)
    return f'M{pts}Z'


shell, letters = [], []
for i, c in enumerate(contours):
    if hier[i][3] != -1 or cv2.contourArea(c) < 15:
        continue
    d = to_d(c)
    # agujeros (ej. la "a"): van en el mismo trazo
    j = hier[i][2]
    while j != -1:
        if cv2.contourArea(contours[j]) >= 6:
            d += to_d(contours[j])
        j = hier[j][0]
    x, y, w, h = cv2.boundingRect(c)
    cx, cy = x + w / 2, y + h / 2
    if y >= 300 and x >= 160 and h <= 40:
        line = 0 if y < 330 else 1  # "Mi mar" arriba, "Mi casa" abajo
        letters.append((line * 1000 + x, d))
    else:
        dist = math.hypot(cx - CENTER[0], cy - CENTER[1])
        ang = (math.atan2(cy - CENTER[1], cx - CENTER[0]) + math.pi / 2) % (2 * math.pi)
        shell.append((dist / 260 + 0.18 * ang / (2 * math.pi), d))

shell.sort()
letters.sort()
lines = [
    '/* Generado por scripts/trace-logo.py — no editar a mano. */',
    '/** Contorno del logo (calcado del PNG original, viewBox 0 0 %d %d). */' % (W, H),
    'export const LOGO_VIEWBOX = { w: %d, h: %d };' % (W, H),
    '/** Centro del espiral: de ahí nace el dibujo y la tinta. */',
    'export const LOGO_CENTER = { x: %d, y: %d };' % CENTER,
    '/** Radio que cubre todo el logo (con el borde suave de la tinta). */',
    'export const LOGO_INK_RADIUS = %d;' % int(max(math.hypot(CENTER[0]-x, CENTER[1]-y) for x in (0, W) for y in (0, H)) / 0.82 + 4),
    '/** Rayas del caracol, del centro hacia afuera (orden de dibujo). */',
    'export const LOGO_SHELL: string[] = [',
    *[f"  '{d}'," for _, d in shell],
    '];',
    '/** Letras "Mi mar" y "Mi casa", de izquierda a derecha. */',
    'export const LOGO_LETTERS: string[] = [',
    *[f"  '{d}'," for _, d in letters],
    '];',
    '',
]
open(OUT, 'w').write('\n'.join(lines))
print(len(shell), 'rayas,', len(letters), 'letras')
