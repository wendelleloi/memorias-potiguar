import type { Op } from '../core';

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

const macauSal = (): string => `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração das salinas de Macau com montes de sal, um carrinho no trilho e torres eólicas ao fundo">
    <rect width="320" height="200" fill="#BFE6EC"/><circle cx="52" cy="40" r="20" fill="#FFC93C"/>
    <rect y="96" width="320" height="104" fill="#E9DFC6"/>
    <g stroke="#525F69" stroke-width="3" stroke-linecap="round">
      <path d="M200 96V40M250 96V52M292 96V46"/>
    </g>
    <g fill="#F5EFE0" stroke="#525F69" stroke-width="2">
      <path d="M200 40l-4-24 8 0zM200 40l22 10-4 6zM200 40l-20 12-3-6z"/>
      <path d="M250 52l-3-18 6 0zM250 52l16 8-3 5zM250 52l-15 9-3-5z"/>
      <path d="M292 46l-3-20 6 0zM292 46l18 9-3 5zM292 46l-17 10-3-5z"/>
    </g>
    <rect x="16" y="110" width="126" height="34" rx="4" fill="#9CCFD6" stroke="#0B7A8A" stroke-width="3"/>
    <rect x="164" y="110" width="140" height="34" rx="4" fill="#C7A6D9" stroke="#6A4FB3" stroke-width="3"/>
    <rect x="16" y="154" width="288" height="8" fill="#8A5A33"/>
    <path d="M40 186l22-30 22 30zM96 186l18-24 18 24zM228 186l22-30 22 30z" fill="#fff" stroke="#9AA6AE" stroke-width="2"/>
    <rect x="140" y="136" width="44" height="18" rx="3" fill="#C93D1B" stroke="#7A2411" stroke-width="3"/>
    <circle cx="150" cy="158" r="5" fill="#3B4750"/><circle cx="174" cy="158" r="5" fill="#3B4750"/>
    <path d="M146 136l8-10 8 10 8-8 8 8z" fill="#fff" stroke="#9AA6AE" stroke-width="1.5"/></svg>`;

export const ALBUM_ART: Record<string, () => string> = {
  'forte-reis-magos': forteReisMagos,
  'mossoro-liberdade': mossoroLiberdade,
  'macau-sal': macauSal,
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
