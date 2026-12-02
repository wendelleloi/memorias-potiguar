# ADR 0003: Blockly 13 com teclado nativo, sem plugin

Data: 2026-12-02 · Status: proposta (resultado do spike da Fase 3)

## Contexto

O planejamento da Fase 3 (ADR 0002, no branch de planejamento) pediu um spike antes de escrever a fase: o plugin
`@blockly/keyboard-navigation` 3.0.5 declara `blockly ^12.3.0`, e a versão atual é a 13.5.0. A dúvida era usar o
Blockly 13 sem o plugin ou fixar o 12.5 com ele. O pedido é que os blocos funcionem com mouse e com teclado.

## O que o spike mostrou

Testado no Chromium (Playwright) com a caixa de blocos da Fase 3 (andar, virar, coletar sal, repita N vezes,
se houver sal). O editor final está em `src/engines/loop-track/blockly-editor.ts`.

- **O Blockly 13.5 já traz a navegação por teclado no núcleo** (atalhos para mover blocos, focar a caixa de blocos e
  a área de trabalho, anúncios para leitor de tela). O plugin não é necessário.
- **Mouse:** arrastar da caixa de blocos para baixo de "ao começar" encaixa o bloco; dentro de "repita" também.
- **Teclado:** Tab chega à caixa de blocos; setas escolhem o bloco; Enter pega o bloco e já sugere um lugar
  ("depois de andar", "dentro de repita"); setas trocam o lugar; Enter solta; Esc cancela; `T` volta à caixa de blocos.
  O programa montado só pelo teclado ficou igual ao montado com o mouse.
- **Lacunas:** parte dos anúncios do leitor de tela vem em inglês no pacote `pt-br` ("Moving andar after…"); o editor
  traduz essas mensagens. Os ícones de lixeira e zoom buscam imagens num servidor externo por padrão; o jogo serve a
  pasta `media` do próprio pacote (`public/blockly-media/`), para funcionar offline.

## Decisão

- Usar **`blockly@13.5.0`** fixo, **sem** `@blockly/keyboard-navigation`.
- Importar só `blockly/core` (sem geradores de código): os blocos viram uma árvore de dados (`TrackCmd[]`), nunca
  JavaScript. O núcleo `src/core/track/` executa essa árvore.
- Carregar o editor só na Fase 3, com import dinâmico.
- Mostrar na tela da Fase 3 um quadro "Como usar só o teclado" com esses atalhos.

## Consequências

- Uma dependência a menos para manter. Se uma versão futura do Blockly mudar os atalhos, o quadro de ajuda muda junto.
- O teste manual por teclado entra no checklist dos PRs da Fase 3.
