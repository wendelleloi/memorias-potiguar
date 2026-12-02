# ADR 0002: Revisão da pilha para as seis fases do REA

Data: 2026-12-02 · Status: proposta (aguarda confirmação do wendell sobre framework de UI)

## Contexto

A iniciativa `initiative-memorias-do-potiguar` leva o protótipo (Fases 1 e 2) às seis fases do REA, com fotos reais,
mapa do RN, progresso salvo, material do professor e modo em duplas. Revisamos o ADR 0001 contra esse escopo.

## Decisões

1. **Mantém TypeScript + Vite + DOM/SVG, sem framework de UI e sem engine de jogos.** O estado de cada tela é pequeno
   (fase atual, programa do aluno, resultado). Os motores são isolados (`engines/types.ts`) e podem adotar um
   framework um a um no futuro, se a equipe quiser. Grafos (Fase 5) e listas (Fase 4) são núcleos próprios em
   `src/core/`, sem biblioteca.
2. **Blockly na Fase 3** (decisão do wendell, 2026-12-02), gerando AST em JSON para o interpretador, como no ADR 0001.
   A primeira história da Fase 3 é um spike de acessibilidade: `@blockly/keyboard-navigation` 3.0.5 declara
   `blockly ^12.3.0`, e a versão atual é 13.5.0. Se o Blockly 13 funcionar só por teclado, usamos o 13; senão,
   fixamos `blockly@12.5` com o plugin. O Blockly é carregado só na Fase 3 (import dinâmico), para não pesar nas outras.
3. **Distribuição agora: GitHub Pages; offline instalável (PWA) depois.** O build (`npm run build`) é publicado no
   Pages para teste. O PWA (`vite-plugin-pwa`) fica para depois, mas o código já segue as regras que o tornam barato:
   - fontes hospedadas no projeto (`@fontsource/atkinson-hyperlegible` e `@fontsource/fredoka`, OFL-1.1), sem Google
     Fonts;
   - fotos baixadas do Wikimedia Commons uma vez, reduzidas (WebP) por script com `sharp` e versionadas no repositório;
     o jogo nunca busca recurso externo em tempo de execução;
   - caminhos relativos (`base: './'`).
   Observação: abrir `dist/index.html` direto do pendrive (`file://`) não funciona nos navegadores atuais, porque
   bloqueiam scripts de módulo nesse modo. Para pendrive, a saída futura é o PWA ou um build em arquivo único.
4. **Progresso em `localStorage`** com chave versionada (`memorias-potiguar:v1`) e migração explícita ao mudar o
   formato. Nada sai do navegador (LGPD).
5. **Material impresso** é HTML com CSS de impressão (`@media print`); o professor salva em PDF pelo navegador.
6. **Versões congeladas durante a iniciativa:** Vite 6.4 e TypeScript 5.9 (as atuais são Vite 8.4 e TS 7.0). A
   atualização vem depois, num PR só para isso.

## Alternativas consideradas

- **React ou Vue:** viáveis, mas exigiriam reescrever telas e motores já prontos e somariam conceitos para a equipe,
  sem resolver um problema que temos hoje. Reavaliar se o estado da interface crescer (por exemplo, modo em duplas
  com muitas telas compartilhadas).
- **Estender a lista de comandos em vez de Blockly:** mais leve e já acessível; preterida pela familiaridade visual
  do Blockly ("estilo Scratch").
- **PWA já nesta iniciativa:** adiado; o custo depois é pequeno se as regras do item 3 forem seguidas.

## Consequências

- Uma URL do GitHub Pages serve para o wendell e os alunos testarem. O GitHub Pages gratuito exige repositório público.
- O épico de fotos inclui trocar as fontes para locais, já que fotos e fontes são os dois recursos externos.
- A Fase 3 começa por um spike de Blockly e teclado antes de escrever as fases.
