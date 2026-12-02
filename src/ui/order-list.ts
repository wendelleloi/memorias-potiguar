import { moveItem } from '../core';
import { esc } from './dom';

export interface OrderListOptions {
  /** Texto de cada item, na ordem certa (os índices de `order` apontam para cá). */
  texts: readonly string[];
  /** Ordem inicial: `order[i]` é o índice em `texts` de quem fica na posição i. */
  order: readonly number[];
  /** Desenho do conteúdo de um item (padrão: o texto). Recebe o índice em `texts`. */
  content?(index: number): string;
  /** Avisado depois de cada troca, com o texto movido e a nova posição (1, 2, 3...). */
  onMove?(text: string, pos: number): void;
}

export interface OrderList {
  order(): number[];
  setOrder(order: readonly number[]): void;
  /** Marca posições erradas (a partir de 0) com "✗ fora do lugar"; lista vazia limpa as marcas. */
  mark(wrong: readonly number[]): void;
  /** Trava a lista (sem setas), quando a ordem está certa. */
  lock(): void;
}

/**
 * Lista para pôr em ordem com botões Subir e Descer (teclado e toque, sem arrastar).
 * O foco fica no item que se moveu, para dar vários passos seguidos.
 */
export function mountOrderList(ol: HTMLElement, opt: OrderListOptions): OrderList {
  let order = [...opt.order];
  let wrong: readonly number[] = [];
  let locked = false;

  function render(focus?: { index: number; dir: 'up' | 'down' }): void {
    ol.innerHTML = order
      .map((idx, pos) => {
        const text = opt.texts[idx] ?? '';
        const bad = wrong.includes(pos);
        return `<li class="ord ${bad ? 'bad' : ''} ${locked ? 'ok' : ''}" data-idx="${idx}">
          <span class="pos" aria-hidden="true">${pos + 1}</span>
          <span class="txt">${opt.content ? opt.content(idx) : esc(text)}${bad ? ' <span class="tag warn">✗ fora do lugar</span>' : ''}</span>
          ${
            locked
              ? '<span class="tag ok">✓</span>'
              : `<span class="arrows">
            <button class="btn alt sm" type="button" data-dir="up" aria-label="Subir: ${esc(text)}" ${pos === 0 ? 'disabled' : ''}>↑</button>
            <button class="btn alt sm" type="button" data-dir="down" aria-label="Descer: ${esc(text)}" ${pos === order.length - 1 ? 'disabled' : ''}>↓</button>
          </span>`
          }
        </li>`;
      })
      .join('');
    ol.querySelectorAll<HTMLButtonElement>('button[data-dir]').forEach((b) => {
      b.onclick = () => {
        const li = b.closest<HTMLElement>('li');
        const idx = Number(li?.dataset.idx);
        const from = order.indexOf(idx);
        const dir = b.dataset.dir === 'up' ? 'up' : 'down';
        const to = dir === 'up' ? from - 1 : from + 1;
        order = moveItem(order, from, to);
        wrong = [];
        render({ index: idx, dir });
        opt.onMove?.(opt.texts[idx] ?? '', order.indexOf(idx) + 1);
      };
    });
    if (focus) {
      const li = ol.querySelector<HTMLElement>(`li[data-idx="${focus.index}"]`);
      const same = li?.querySelector<HTMLButtonElement>(`button[data-dir="${focus.dir}"]`);
      const other = li?.querySelector<HTMLButtonElement>(`button[data-dir="${focus.dir === 'up' ? 'down' : 'up'}"]`);
      (same && !same.disabled ? same : other)?.focus();
    }
  }

  render();
  return {
    order: () => [...order],
    setOrder(o) {
      order = [...o];
      wrong = [];
      render();
    },
    mark(w) {
      wrong = w;
      render();
    },
    lock() {
      locked = true;
      wrong = [];
      render();
    },
  };
}
