/**
 * Mapa simplificado do Rio Grande do Norte: contorno aproximado e projeção de latitude/longitude para o desenho.
 * Ilustração fora de escala, só para localizar as cidades das fases. Lógica pura, sem DOM.
 */

/** Limites usados no desenho (graus). O validador usa os mesmos para recusar pontos fora do estado. */
export const RN_BOUNDS = { north: -4.75, south: -7.05, west: -38.7, east: -34.9 } as const;

/** Contorno aproximado do estado, sentido horário a partir de Tibau, no litoral norte. [lat, lon] */
export const RN_OUTLINE: readonly (readonly [number, number])[] = [
  [-4.83, -37.26],
  [-4.95, -37.13],
  [-5.05, -36.9],
  [-5.08, -36.63],
  [-5.08, -36.32],
  [-5.12, -36.0],
  [-5.15, -35.7],
  [-5.2, -35.46],
  [-5.48, -35.26],
  [-5.76, -35.19],
  [-6.0, -35.1],
  [-6.19, -35.08],
  [-6.37, -35.0],
  [-6.48, -34.97],
  [-6.5, -35.3],
  [-6.6, -35.7],
  [-6.5, -36.0],
  [-6.75, -36.3],
  [-6.95, -36.55],
  [-6.98, -36.75],
  [-6.75, -36.95],
  [-6.55, -37.2],
  [-6.4, -37.5],
  [-6.3, -37.8],
  [-6.1, -38.05],
  [-6.0, -38.4],
  [-6.25, -38.55],
  [-5.95, -38.6],
  [-5.6, -38.3],
  [-5.3, -37.95],
  [-5.05, -37.6],
];

export const insideRnBounds = (lat: number, lon: number): boolean =>
  lat <= RN_BOUNDS.north && lat >= RN_BOUNDS.south && lon >= RN_BOUNDS.west && lon <= RN_BOUNDS.east;

/** Converte latitude/longitude em coordenadas do desenho (0..width, 0..height), norte para cima. */
export function project(lat: number, lon: number, width: number, height: number): { x: number; y: number } {
  const x = ((lon - RN_BOUNDS.west) / (RN_BOUNDS.east - RN_BOUNDS.west)) * width;
  const y = ((RN_BOUNDS.north - lat) / (RN_BOUNDS.north - RN_BOUNDS.south)) * height;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

/** Atributo `points` de um polígono SVG com o contorno do estado. */
/** Posição do nome de um ponto do mapa: abaixo (ou acima, perto da borda de baixo), alinhado para dentro perto das bordas. */
export function pinLabel(
  x: number,
  y: number,
  width: number,
  height: number,
): { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' } {
  const dy = y > height * 0.8 ? -26 : 40;
  if (x > width * 0.8) return { dx: 12, dy, anchor: 'end' };
  if (x < width * 0.2) return { dx: -12, dy, anchor: 'start' };
  return { dx: 0, dy, anchor: 'middle' };
}

export function outlinePoints(width: number, height: number): string {
  return RN_OUTLINE.map(([lat, lon]) => {
    const { x, y } = project(lat, lon, width, height);
    return `${x},${y}`;
  }).join(' ');
}
