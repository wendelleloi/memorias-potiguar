/**
 * Mapa simplificado do Rio Grande do Norte: contorno aproximado e projeção de latitude/longitude para o desenho.
 * Ilustração fora de escala, só para localizar as cidades das fases. Lógica pura, sem DOM.
 */

/** Limites usados no desenho (graus). O validador usa os mesmos para recusar pontos fora do estado. */
export const RN_BOUNDS = { north: -4.75, south: -7.05, west: -38.7, east: -34.9 } as const;

/** Contorno do estado (formato "elefante"), sentido horário a partir de Tibau, no litoral norte. [lat, lon] */
export const RN_OUTLINE: readonly (readonly [number, number])[] = [
  [-4.831, -37.268],
  [-4.831, -37.227],
  [-4.925, -37.134],
  [-4.911, -36.907],
  [-4.961, -36.814],
  [-5.016, -36.773],
  [-5.081, -36.65],
  [-5.074, -36.457],
  [-5.052, -36.453],
  [-5.052, -36.423],
  [-5.11, -36.237],
  [-5.085, -36.233],
  [-5.103, -36.092],
  [-5.059, -36.003],
  [-5.045, -35.906],
  [-5.081, -35.671],
  [-5.164, -35.43],
  [-5.277, -35.322],
  [-5.342, -35.31],
  [-5.519, -35.206],
  [-5.719, -35.162],
  [-5.777, -35.173],
  [-5.831, -35.139],
  [-5.979, -35.117],
  [-6.019, -35.087],
  [-6.179, -35.08],
  [-6.251, -35.02],
  [-6.335, -35.028],
  [-6.421, -34.972],
  [-6.516, -34.972],
  [-6.541, -35.336],
  [-6.508, -35.385],
  [-6.501, -35.56],
  [-6.469, -35.634],
  [-6.501, -35.783],
  [-6.49, -35.872],
  [-6.505, -35.951],
  [-6.447, -36.085],
  [-6.454, -36.237],
  [-6.407, -36.282],
  [-6.36, -36.267],
  [-6.32, -36.286],
  [-6.316, -36.371],
  [-6.385, -36.453],
  [-6.392, -36.49],
  [-6.436, -36.516],
  [-6.494, -36.513],
  [-6.552, -36.431],
  [-6.577, -36.431],
  [-6.624, -36.442],
  [-6.606, -36.513],
  [-6.661, -36.539],
  [-6.795, -36.501],
  [-6.827, -36.539],
  [-6.889, -36.554],
  [-6.94, -36.688],
  [-6.983, -36.721],
  [-6.983, -36.751],
  [-6.965, -36.773],
  [-6.918, -36.777],
  [-6.882, -36.777],
  [-6.86, -36.755],
  [-6.838, -36.803],
  [-6.787, -36.803],
  [-6.74, -36.836],
  [-6.737, -36.9],
  [-6.78, -36.941],
  [-6.787, -36.974],
  [-6.729, -36.985],
  [-6.719, -37.008],
  [-6.766, -37.063],
  [-6.784, -37.142],
  [-6.824, -37.179],
  [-6.842, -37.246],
  [-6.784, -37.242],
  [-6.722, -37.298],
  [-6.682, -37.495],
  [-6.552, -37.491],
  [-6.537, -37.436],
  [-6.508, -37.413],
  [-6.338, -37.369],
  [-6.273, -37.294],
  [-6.24, -37.283],
  [-6.168, -37.171],
  [-6.074, -37.186],
  [-6.03, -37.164],
  [-6.019, -37.186],
  [-6.07, -37.287],
  [-6.077, -37.354],
  [-6.135, -37.424],
  [-6.211, -37.666],
  [-6.2, -37.737],
  [-6.215, -37.767],
  [-6.298, -37.767],
  [-6.4, -37.867],
  [-6.432, -37.908],
  [-6.45, -38.001],
  [-6.483, -38.031],
  [-6.458, -38.076],
  [-6.508, -38.12],
  [-6.498, -38.325],
  [-6.421, -38.426],
  [-6.407, -38.482],
  [-6.371, -38.496],
  [-6.378, -38.578],
  [-6.266, -38.571],
  [-6.106, -38.493],
  [-6.066, -38.452],
  [-6.077, -38.318],
  [-5.903, -38.147],
  [-5.845, -38.143],
  [-5.737, -38.065],
  [-5.624, -38.05],
  [-5.487, -37.905],
  [-5.302, -37.8],
  [-4.943, -37.666],
  [-4.9, -37.607],
  [-4.835, -37.272],
];

/** Massa continental vizinha (Ceará a oeste e Paraíba ao sul) para manter o oceano apenas ao norte e a leste. [lat, lon] */
export const RN_NEIGHBORS: readonly (readonly [number, number])[] = [
  [-4.65, -38.85],
  [-4.65, -37.35],
  [-4.72, -37.33],
  [-4.83, -37.24],
  [-5.7, -36.2],
  [-6.45, -34.97],
  [-6.6, -34.97],
  [-6.75, -34.97],
  [-6.9, -34.95],
  [-7.03, -34.89],
  [-7.15, -34.86],
  [-7.15, -38.85],
];

export const insideRnBounds = (lat: number, lon: number): boolean =>
  lat <= RN_BOUNDS.north && lat >= RN_BOUNDS.south && lon >= RN_BOUNDS.west && lon <= RN_BOUNDS.east;

/** Converte latitude/longitude em coordenadas do desenho (0..width, 0..height), norte para cima. */
export function project(lat: number, lon: number, width: number, height: number): { x: number; y: number } {
  const x = ((lon - RN_BOUNDS.west) / (RN_BOUNDS.east - RN_BOUNDS.west)) * width;
  const y = ((RN_BOUNDS.north - lat) / (RN_BOUNDS.north - RN_BOUNDS.south)) * height;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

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

function polygonPoints(coords: readonly (readonly [number, number])[], width: number, height: number): string {
  return coords
    .map(([lat, lon]) => {
      const { x, y } = project(lat, lon, width, height);
      return `${x},${y}`;
    })
    .join(' ');
}

/** Atributo `points` de um polígono SVG com o contorno do estado. */
export function outlinePoints(width: number, height: number): string {
  return polygonPoints(RN_OUTLINE, width, height);
}

/** Atributo `points` de um polígono SVG com os estados vizinhos (CE e PB). */
export function neighborsPoints(width: number, height: number): string {
  return polygonPoints(RN_NEIGHBORS, width, height);
}
