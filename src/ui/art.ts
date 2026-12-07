import type { Op, TrackBlockKind } from '../core';
import type { AvatarId } from '../content/types';

/**
 * Arte vetorial do jogo (SVG em texto). Tudo original, licença CC BY-SA 4.0 junto com o conteúdo.
 * Para adicionar um cartão de álbum novo: crie a função e registre em ALBUM_ART com a mesma chave usada em `album.art` do level.json.
 */

/** Caju olhando para cima (N). A interface gira o grupo conforme a direção. */
export const SPRITE = `
  <ellipse cx="32" cy="58" rx="16" ry="3" fill="rgba(0,0,0,.18)"/>
  <rect x="11" y="34" width="8" height="16" rx="4" fill="#3C4A52"/><rect x="45" y="34" width="8" height="16" rx="4" fill="#3C4A52"/>
  <ellipse cx="32" cy="36" rx="17" ry="19" fill="#E8542B" stroke="#7A2411" stroke-width="2"/>
  <path d="M22 14 C24 6 40 6 42 14 C37 11 27 11 22 14Z" fill="#4B4F55" stroke="#2B2E32" stroke-width="1.5"/>
  <circle cx="25.5" cy="27" r="5" fill="#fff"/><circle cx="38.5" cy="27" r="5" fill="#fff"/>
  <circle cx="25.5" cy="26" r="2.4" fill="#10303A"/><circle cx="38.5" cy="26" r="2.4" fill="#10303A"/>
  <path d="M26 40 Q32 45 38 40" fill="none" stroke="#7A2411" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M32 0 L26 9 H38Z" fill="#FFC93C" stroke="#2B2E32" stroke-width="1.5" stroke-linejoin="round"/>`;

export const bubbleIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${SPRITE}</svg>`;

export const heroCaju = (): string =>
  `<svg viewBox="0 0 300 300" role="img" aria-label="Caju, o robozinho com formato de caju">
    <rect width="300" height="300" rx="24" fill="#8FD3DC"/><rect y="215" width="300" height="85" fill="#0B7A8A"/>
    <circle cx="240" cy="60" r="26" fill="#FFC93C"/><g transform="translate(60 40) scale(3)">${SPRITE}</g></svg>`;

const forteReisMagos = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração do Forte dos Reis Magos à beira do rio e do mar">
    <rect width="320" height="200" fill="#8FD3DC"/><circle cx="262" cy="42" r="22" fill="#FFC93C"/>
    <rect y="132" width="320" height="68" fill="#0B7A8A"/>
    <path d="M0 150Q20 142 40 150T80 150T120 150T160 150T200 150T240 150T280 150T320 150" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
    <path d="M0 172Q20 164 40 172T80 172T120 172T160 172T200 172T240 172T280 172T320 172" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>
    <path d="M30 134 L90 112 L250 112 L290 134Z" fill="#D9C9A0"/>
    <polygon points="70,126 105,76 215,76 250,126" fill="#8A97A1" stroke="#525F69" stroke-width="3"/>
    <rect x="125" y="50" width="70" height="30" fill="#A7B2BA" stroke="#525F69" stroke-width="3"/>
    <path d="M125 50h10v-8h10v8h10v-8h10v8h10v-8h10v8h10v-8h10v8" fill="#A7B2BA" stroke="#525F69" stroke-width="3"/>
    <path d="M160 50V22" stroke="#525F69" stroke-width="3"/><path d="M160 22l26 7-26 7z" fill="#C93D1B"/>
    <rect x="148" y="96" width="24" height="30" rx="12" fill="#3B4750"/></svg>`;

const mossoroLiberdade = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração de Mossoró ao pôr do sol no sertão potiguar com a igreja e palmeiras">
    <rect width="320" height="200" fill="#F8D27C"/>
    <circle cx="246" cy="54" r="28" fill="#E8542B"/>
    <path d="M0 142 Q80 120 160 138 T320 132 V200 H0Z" fill="#C97A3D"/>
    <rect y="152" width="320" height="48" fill="#8A5A33"/>
    <rect x="108" y="88" width="104" height="64" rx="4" fill="#F5EFE0" stroke="#525F69" stroke-width="3"/>
    <polygon points="102,88 160,52 218,88" fill="#C93D1B" stroke="#7A2411" stroke-width="3"/>
    <rect x="148" y="114" width="24" height="38" rx="12" fill="#3B4750"/>
    <circle cx="160" cy="74" r="8" fill="#FFC93C" stroke="#525F69" stroke-width="2"/>
    <rect x="122" y="106" width="14" height="22" rx="7" fill="#0B7A8A"/>
    <rect x="184" y="106" width="14" height="22" rx="7" fill="#0B7A8A"/>
    <path d="M48 152 V102 M48 102 L32 92 M48 102 L64 92 M48 102 L36 112 M48 102 L62 112" stroke="#17794A" stroke-width="4" stroke-linecap="round"/>
    <path d="M274 152 V108 M274 108 L260 98 M274 108 L288 98 M274 108 L262 118 M274 108 L286 118" stroke="#17794A" stroke-width="4" stroke-linecap="round"/>
  </svg>`;

/** Pilha de sal: triângulo branco, usado nas salinas. `x`,`y` é o centro da base. */
const saltPile = (x: number, y: number, w: number): string =>
  `<path d="M${x - w / 2} ${y} L${x} ${y - w * 0.8} L${x + w / 2} ${y}Z" fill="#fff" stroke="#8C9AA3" stroke-width="2" stroke-linejoin="round"/>`;

const windTurbine = (x: number, y: number, h: number): string =>
  `<path d="M${x} ${y} V${y - h}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M${x} ${y - h} L${x - h * 0.35} ${y - h - h * 0.3} M${x} ${y - h} L${x + h * 0.35} ${y - h - h * 0.3} M${x} ${y - h} V${y - h * 1.45}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;

const macauGuamare = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração de salinas com tanques azuis e rosa, montes de sal branco e torres de energia eólica">
    <rect width="320" height="200" fill="#BFE7EE"/><circle cx="60" cy="42" r="22" fill="#FFC93C"/>
    ${windTurbine(210, 100, 56)}${windTurbine(262, 104, 44)}${windTurbine(160, 102, 36)}
    <rect y="100" width="320" height="100" fill="#EAC5B5"/>
    <rect x="14" y="116" width="90" height="34" rx="6" fill="#A9DCE6"/><rect x="116" y="116" width="90" height="34" rx="6" fill="#E9B6C0"/>
    <rect x="218" y="116" width="88" height="34" rx="6" fill="#A9DCE6"/><rect x="14" y="158" width="90" height="34" rx="6" fill="#E9B6C0"/>
    <rect x="116" y="158" width="90" height="34" rx="6" fill="#A9DCE6"/><rect x="218" y="158" width="88" height="34" rx="6" fill="#E9B6C0"/>
    ${saltPile(150, 150, 30)}${saltPile(184, 150, 22)}${saltPile(60, 192, 28)}
  </svg>`;

export const ALBUM_ART: Record<string, () => string> = {
  'forte-reis-magos': forteReisMagos,
  'mossoro-liberdade': mossoroLiberdade,
  'macau-guamare': macauGuamare,
};

/** Seu Salino, o salineiro que ajuda o carrinho de sal (Fase 3). */
const SALINO = `
  <circle cx="32" cy="32" r="32" fill="#8FD3DC"/>
  <path d="M12 64 C12 50 22 46 32 46 C42 46 52 50 52 64Z" fill="#fff"/>
  <circle cx="32" cy="32" r="13" fill="#C98B5B"/>
  <circle cx="27" cy="31" r="1.8" fill="#2B2E32"/><circle cx="37" cy="31" r="1.8" fill="#2B2E32"/>
  <path d="M27 37 Q32 41 37 37" fill="none" stroke="#7A3F1E" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="32" cy="22" rx="22" ry="5.5" fill="#F4E4B8" stroke="#B08A4A" stroke-width="2"/>
  <path d="M20 22 C20 8 44 8 44 22Z" fill="#F4E4B8" stroke="#B08A4A" stroke-width="2" stroke-linejoin="round"/>
  <path d="M20.5 19 H43.5" stroke="#C93D1B" stroke-width="3"/>`;

export const salinoIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${SALINO}</svg>`;

const LINHA = `
  <circle cx="32" cy="32" r="32" fill="#F3C7D3"/>
  <path d="M12 64 C12 50 22 46 32 46 C42 46 52 50 52 64Z" fill="#6A4FB3"/>
  <path d="M22 52 L26 56 L30 52 L34 56 L38 52 L42 56" fill="none" stroke="#FFC93C" stroke-width="2"/>
  <path d="M18 34 C16 14 48 14 46 34 C46 26 40 20 32 20 C24 20 18 26 18 34Z" fill="#5A3A2A"/>
  <circle cx="32" cy="33" r="13" fill="#B97A53"/>
  <circle cx="27" cy="32" r="1.8" fill="#2B2E32"/><circle cx="37" cy="32" r="1.8" fill="#2B2E32"/>
  <path d="M27 38 Q32 42 37 38" fill="none" stroke="#7A3F1E" stroke-width="2" stroke-linecap="round"/>
  <circle cx="32" cy="15" r="6" fill="#5A3A2A"/>
  <path d="M44 18 L52 10" stroke="#9AA6AE" stroke-width="2" stroke-linecap="round"/>
  <path d="M52 10 C58 16 52 24 46 22" fill="none" stroke="#C93D1B" stroke-width="1.6"/>`;

export const linhaIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${LINHA}</svg>`;

/** Capitã Brisa, a aviadora de Parnamirim (Fase 5): gorro de couro, óculos de voo e lenço. */
const BRISA = `
  <circle cx="32" cy="32" r="32" fill="#BFE3F5"/>
  <path d="M12 64 C12 50 22 46 32 46 C42 46 52 50 52 64Z" fill="#4E6B3A"/>
  <path d="M24 47 L32 54 L40 47 L44 58 L36 54Z" fill="#E8542B"/>
  <circle cx="32" cy="34" r="13" fill="#8E5A3C"/>
  <circle cx="27" cy="34" r="1.8" fill="#2B2E32"/><circle cx="37" cy="34" r="1.8" fill="#2B2E32"/>
  <path d="M27 40 Q32 44 37 40" fill="none" stroke="#4A2616" stroke-width="2" stroke-linecap="round"/>
  <path d="M18 36 C16 14 48 14 46 36 C44 26 40 22 32 22 C24 22 20 26 18 36Z" fill="#7A4A2A" stroke="#4A2616" stroke-width="1.5"/>
  <circle cx="25" cy="24" r="5" fill="#BFE3F5" stroke="#3C4A52" stroke-width="2.5"/>
  <circle cx="39" cy="24" r="5" fill="#BFE3F5" stroke="#3C4A52" stroke-width="2.5"/>
  <path d="M30 24 H34" stroke="#3C4A52" stroke-width="2.5"/>`;

export const brisaIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${BRISA}</svg>`;

/** Vigia Lume, o guarda do Farol da Memória (Fase 6): quepe azul, barba branca e lampião. */
const LUME = `
  <circle cx="32" cy="32" r="32" fill="#1F3A5F"/>
  <path d="M12 64 C12 50 22 46 32 46 C42 46 52 50 52 64Z" fill="#F5EFE0"/>
  <path d="M28 50 H36 V64 H28Z" fill="#1F3A5F"/>
  <circle cx="32" cy="34" r="13" fill="#D9A37E"/>
  <path d="M20 36 C22 50 42 50 44 36 C40 42 24 42 20 36Z" fill="#fff" stroke="#C9C9C9" stroke-width="1"/>
  <circle cx="27" cy="32" r="1.8" fill="#2B2E32"/><circle cx="37" cy="32" r="1.8" fill="#2B2E32"/>
  <path d="M28 39 Q32 41 36 39" fill="none" stroke="#7A3F1E" stroke-width="2" stroke-linecap="round"/>
  <path d="M18 24 H46 L44 18 C40 12 24 12 20 18Z" fill="#14304F" stroke="#0A1B2E" stroke-width="1.5"/>
  <rect x="16" y="23" width="32" height="4" rx="2" fill="#0A1B2E"/>
  <circle cx="32" cy="19" r="2.5" fill="#FFC93C"/>
  <rect x="48" y="44" width="10" height="13" rx="2" fill="#FFC93C" stroke="#7A5A00" stroke-width="1.5"/>
  <path d="M50 44 Q53 38 56 44" fill="none" stroke="#7A5A00" stroke-width="1.5"/>`;

export const lumeIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${LUME}</svg>`;

/** Professora Aurora, guardiã da Escola da Abolição em Mossoró (Fase 2). */
const AURORA = `
  <circle cx="32" cy="32" r="32" fill="#8FD3DC"/>
  <path d="M12 64 C12 50 22 46 32 46 C42 46 52 50 52 64Z" fill="#C93D1B"/>
  <circle cx="32" cy="14" r="6.5" fill="#2A2628"/>
  <path d="M18 35 C17 15 47 15 46 35 C45 26 40 20 32 20 C24 20 19 26 18 35Z" fill="#2A2628"/>
  <circle cx="32" cy="33" r="13" fill="#9E5B3C"/>
  <circle cx="26.5" cy="32" r="4" fill="none" stroke="#1E292E" stroke-width="1.8"/>
  <circle cx="37.5" cy="32" r="4" fill="none" stroke="#1E292E" stroke-width="1.8"/>
  <path d="M30.5 32 H33.5" stroke="#1E292E" stroke-width="1.8"/>
  <circle cx="26.5" cy="32" r="1.5" fill="#1E292E"/><circle cx="37.5" cy="32" r="1.5" fill="#1E292E"/>
  <path d="M27.5 39 Q32 42.5 36.5 39" fill="none" stroke="#5A2B18" stroke-width="2" stroke-linecap="round"/>`;

export const auroraIcon = (): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${AURORA}</svg>`;

/** Rosto de quem fala na tela de história (campo `story.dialogue.avatar`). */
export const AVATARS: Record<AvatarId, () => string> = {
  caju: bubbleIcon,
  salino: salinoIcon,
  linha: linhaIcon,
  brisa: brisaIcon,
  lume: lumeIcon,
  aurora: auroraIcon,
};

export const albumArt = (key: string): string => (ALBUM_ART[key] ?? (() => ''))();

/** Ícones dos blocos (usam currentColor). */
export const BLOCK_ICON: Record<Op, string> = {
  forward:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 L17 10 H12.5 V18 H7.5 V10 H3Z" fill="currentColor"/></svg>',
  turnLeft:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 17 V11 a4 4 0 0 0 -4 -4 H8" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M9.5 2.5 L4.5 7 L9.5 11.5Z" fill="currentColor"/></svg>',
  turnRight:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 17 V11 a4 4 0 0 1 4 -4 H12" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M10.5 2.5 L15.5 7 L10.5 11.5Z" fill="currentColor"/></svg>',
  pickKey:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="6" cy="10" r="3.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9.6 10 H18 M14.5 10 V13.5 M18 10 V12.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};

/** Ícones dos blocos do motor loop-track (usam currentColor). */
export const TRACK_ICON: Record<TrackBlockKind, string> = {
  forward:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M18 10 L10 3 V7 H2 V13 H10 V17Z" fill="currentColor"/></svg>',
  collect:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4 H14 L16.5 17 H3.5Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 4 Q10 7 13 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  repeat:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 11 a6 6 0 0 1 10.5 -4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 2.5 V8.5 H10Z" fill="currentColor"/><path d="M16 9 a6 6 0 0 1 -10.5 4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4 17.5 V11.5 H10Z" fill="currentColor"/></svg>',
  ifSalt:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 L18 17 H2Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="10" cy="13.2" r="1.4" fill="currentColor"/><path d="M10 7.6 V10.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

/**
 * Padrões de bordado da memória (Fase 4). Desenhos originais e simples, feitos para mostrar repetição e simetria.
 * Chave = `pattern` no level.json. Cada par tem um desenho diferente, que não depende de cor.
 */
const tile = (body: string): string =>
  `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" rx="10" fill="#FFF8EC"/>${body}</svg>`;
export const BORDADO_ART: Record<string, () => string> = {
  flor: () =>
    tile(
      `<g fill="#C93D1B" stroke="#7A2411" stroke-width="1.5">${[0, 60, 120, 180, 240, 300]
        .map((a) => `<ellipse cx="40" cy="24" rx="7" ry="13" transform="rotate(${a} 40 40)"/>`)
        .join('')}</g><circle cx="40" cy="40" r="7" fill="#FFC93C" stroke="#7A2411" stroke-width="1.5"/>`,
    ),
  losango: () =>
    tile(
      `<g fill="none" stroke="#6A4FB3" stroke-width="4">${[16, 40, 64]
        .map((x) => `<path d="M${x} 22 L${x + 12} 40 L${x} 58 L${x - 12} 40Z"/>`)
        .join('')}</g>`,
    ),
  zigue: () =>
    tile(
      `<g fill="none" stroke="#0B7A8A" stroke-width="4" stroke-linejoin="round">${[28, 44, 60]
        .map((y) => `<path d="M8 ${y} L20 ${y - 10} L32 ${y} L44 ${y - 10} L56 ${y} L68 ${y - 10}"/>`)
        .join('')}</g>`,
    ),
  cruz: () =>
    tile(
      `<g stroke="#17794A" stroke-width="4" stroke-linecap="round">${[20, 40, 60]
        .flatMap((x) => [20, 40, 60].map((y) => `<path d="M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}"/>`))
        .join('')}</g>`,
    ),
  folha: () =>
    tile(
      `<path d="M40 10 V70" stroke="#17794A" stroke-width="3"/><g fill="#7BC47F" stroke="#17794A" stroke-width="1.5">${[22, 40, 58]
        .map(
          (y) =>
            `<path d="M40 ${y} C28 ${y - 12} 16 ${y - 2} 14 ${y + 4} C24 ${y + 6} 34 ${y + 4} 40 ${y}Z"/><path d="M40 ${y} C52 ${y - 12} 64 ${y - 2} 66 ${y + 4} C56 ${y + 6} 46 ${y + 4} 40 ${y}Z"/>`,
        )
        .join('')}</g>`,
    ),
  estrela: () =>
    tile(
      `<path d="M40 12 L47 32 L68 32 L51 45 L57 66 L40 53 L23 66 L29 45 L12 32 L33 32Z" fill="#FFC93C" stroke="#B58500" stroke-width="2.5" stroke-linejoin="round"/>`,
    ),
};

const seridoFeira = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração de uma barraca de feira no sertão do Seridó, com bordado, rede e queijo">
    <rect width="320" height="200" fill="#F8D27C"/><circle cx="262" cy="40" r="20" fill="#E8542B"/>
    <path d="M0 150 Q60 120 120 140 T240 130 T320 138 V200 H0Z" fill="#C97A3D"/>
    <path d="M250 150 V104 M250 104 l-8 -16 M250 112 l10 -14 M250 122 l-10 -10" stroke="#3B7A3A" stroke-width="5" stroke-linecap="round"/>
    <rect x="40" y="96" width="180" height="70" fill="#F5EFE0" stroke="#7A2411" stroke-width="3"/>
    <path d="M30 96 L230 96 L218 70 L42 70Z" fill="#C93D1B" stroke="#7A2411" stroke-width="3"/>
    <path d="M52 70 l6 26 M80 70 l4 26 M108 70 l2 26 M136 70 v26 M164 70 l-2 26 M192 70 l-4 26" stroke="#fff" stroke-width="5" opacity=".7"/>
    <rect x="56" y="108" width="40" height="40" rx="4" fill="#fff" stroke="#6A4FB3" stroke-width="2"/>
    <g fill="#C93D1B">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="76" cy="120" rx="3" ry="7" transform="rotate(${a} 76 128)"/>`).join('')}</g>
    <path d="M110 112 Q135 150 160 112" fill="none" stroke="#0B7A8A" stroke-width="5"/>
    <rect x="176" y="126" width="30" height="22" rx="6" fill="#FFE9A8" stroke="#B58500" stroke-width="2"/>
    <path d="M40 166 H220" stroke="#7A2411" stroke-width="4"/></svg>`;

ALBUM_ART['serido-feira'] = seridoFeira;

const litoralSul = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração de falésias coloridas em Pipa, com o mar, um golfinho e uma pipa no céu">
    <rect width="320" height="200" fill="#9ED8EA"/><circle cx="56" cy="40" r="20" fill="#FFC93C"/>
    <path d="M236 30 l18 -14 l14 18 l-18 14z" fill="#E8542B" stroke="#7A2411" stroke-width="2"/>
    <path d="M250 48 q-6 14 4 22 q-8 10 2 20" fill="none" stroke="#7A2411" stroke-width="2"/>
    <path d="M0 96 H150 L170 130 H0Z" fill="#C9653A"/><path d="M0 110 H158 L170 130 H0Z" fill="#E7A65A"/>
    <path d="M0 96 H150 L146 88 H0Z" fill="#3B7A3A"/>
    <rect y="130" width="320" height="70" fill="#0B7A8A"/>
    <path d="M0 130 H320" stroke="#F5E6C0" stroke-width="6"/>
    <path d="M200 162 q20 -22 44 -4 q-8 2 -10 8 q-16 -8 -34 -4z" fill="#5E7B8C"/>
    <path d="M222 150 l6 -10 l4 12z" fill="#5E7B8C"/>
    <path d="M0 176Q20 168 40 176T80 176T120 176T160 176" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/></svg>`;

ALBUM_ART['litoral-sul'] = litoralSul;

const faroMemoria = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração do Farol da Memória aceso no alto de uma duna, à noite, com o mar e estrelas">
    <rect width="320" height="200" fill="#1F3A5F"/>
    <g fill="#FFE9A8">${[[30, 30], [70, 55], [120, 22], [250, 30], [290, 70], [210, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
    <path d="M168 60 L320 20 V100Z" fill="#FFE9A8" opacity=".35"/>
    <path d="M152 60 L0 30 V96Z" fill="#FFE9A8" opacity=".25"/>
    <path d="M0 160 Q90 110 180 130 T320 150 V200 H0Z" fill="#E7C98C"/>
    <rect y="170" width="320" height="30" fill="#0B4F5C"/>
    <path d="M144 138 L150 70 H170 L176 138Z" fill="#fff" stroke="#525F69" stroke-width="2"/>
    <path d="M147 108 H173 M148 90 H172" stroke="#C93D1B" stroke-width="8"/>
    <rect x="148" y="52" width="24" height="18" rx="3" fill="#FFC93C" stroke="#7A5A00" stroke-width="2"/>
    <path d="M144 52 L160 38 L176 52Z" fill="#C93D1B" stroke="#7A2411" stroke-width="2"/>
    <path d="M0 184Q20 176 40 184T80 184T120 184T160 184T200 184T240 184T280 184T320 184" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/></svg>`;

ALBUM_ART['farol-memoria'] = faroMemoria;
