// Utilidades de color para el sistema visual y el reconocimiento visual MVP.

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function colorDistance(a: string, b: string): number {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  // distancia euclidiana ponderada (aprox. perceptual)
  const rm = (r1 + r2) / 2;
  return Math.sqrt(
    (2 + rm / 256) * (r1 - r2) ** 2 +
      4 * (g1 - g2) ** 2 +
      (2 + (255 - rm) / 256) * (b1 - b2) ** 2
  );
}

/** Distancia mínima promedio entre dos paletas (0 = idénticas). */
export function paletteDistance(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return Infinity;
  const d1 = a.reduce((acc, ca) => acc + Math.min(...b.map((cb) => colorDistance(ca, cb))), 0) / a.length;
  const d2 = b.reduce((acc, cb) => acc + Math.min(...a.map((ca) => colorDistance(ca, cb))), 0) / b.length;
  return (d1 + d2) / 2;
}

export function describeColor(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2 / 255;
  if (max - min < 24) {
    if (l > 0.85) return "blanco";
    if (l > 0.6) return "gris claro";
    if (l > 0.3) return "gris";
    return "negro";
  }
  const hue =
    max === r
      ? ((g - b) / (max - min)) % 6
      : max === g
      ? (b - r) / (max - min) + 2
      : (r - g) / (max - min) + 4;
  const deg = ((hue * 60) + 360) % 360;
  if (deg < 20) return "rojo";
  if (deg < 45) return "naranja";
  if (deg < 70) return "amarillo";
  if (deg < 160) return "verde";
  if (deg < 200) return "cian";
  if (deg < 260) return "azul";
  if (deg < 300) return "violeta";
  if (deg < 340) return "magenta";
  return "rojo";
}
