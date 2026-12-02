---
tracker_id: ""
type: epic
title: "Menu inicial e Caju redesenhado"
parent: initiative-memorias-do-potiguar
covers: []
sources: []
companions: ["_bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md"]
after: ["epic-fotos-dos-lugares"]
refined: true
risk: medium
---

# Menu inicial e Caju redesenhado

## Description

O jogo ganha uma porta de entrada: um menu inicial com "Jogar" e "Créditos das fotos". O Caju, mascote que aparece na história, na grade e no menu, ganha um desenho novo, mais reconhecível como um caju-robô.

## Outcome

O aluno abre o jogo numa tela de boas-vindas com o Caju, escolhe começar ou ver quem fez as fotos, e reconhece o Caju como um caju-robô em todas as telas.

## Requirements

- R1: ao abrir o jogo, aparece um menu inicial com "Jogar" e "Créditos das fotos"; de dentro de uma fase dá para voltar ao menu.
- R2: a tela de créditos lista todas as fotos do jogo, com lugar, fase, autor, licença e link, montada a partir dos `level.json`.
- R3: o Caju tem um desenho novo, original, que lembra um caju (fruto com a castanha) e um robô, usado em todas as telas.
- R4: o novo Caju continua mostrando a direção na grade sem depender de cor e fica legível em tamanho pequeno.

## Constraints

- C1 (parent C1): teclado completo, foco visível, botões de pelo menos 44 px, leitura em voz alta, nada só por cor.
- C2 (parent C3): arte original da equipe (CC BY-SA 4.0); nenhum asset externo novo sem licença e linha no `CREDITS.md`.
- C3 (parent C5): funciona offline, sem dados pessoais.

## Done when

- Abrir o jogo mostra o menu; "Jogar" leva à história da Fase 1 e "Créditos das fotos" mostra as fotos com crédito.
- Uma fase nova com `photo` aparece nos créditos sem mudar código.
- O novo Caju aparece na história, na grade, nas mensagens e no menu, e a grade continua jogável só pelo formato.
- `npm run check` passa e o fluxo é navegável só por teclado.

## Boundaries

- Fora: escolher fase e salvar progresso; fica com epic-mapa-do-rn, que depois liga o mapa ao botão "Jogar".
- Fora: guardiões das fases (Mestre Potengi e outros); ficam com epic-fases-1-2-roteiro-rea e os épicos de cada fase.
- Must not change: o fluxo história → puzzle → minijogo → reflexão e os gabaritos das fases.

## References

- parent — _bmad-output/initiative-memorias-do-potiguar/initiative-memorias-do-potiguar.md, Constraints C1, C3, C5
- companion — _bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md
- code — src/app.ts (fluxo das telas), src/ui/art.ts (SPRITE e heroCaju), CREDITS.md

## Notes

- Decision: 2026-12-02 (wendell) — pediu as duas histórias: menu com iniciar e créditos das fotos, e melhorar o design do Caju.
- Assumption: fica logo depois do épico das fotos na ordem de construção, antes da Fase 3, porque a Fase 3 já vai usar o Caju novo. wendell pode mudar a ordem.
- Open question: o texto da Fase 1 diz "robozinho com formato de cajueiro"; cajueiro é a árvore e caju é o fruto. Trocar para "formato de caju"? (wendell)
