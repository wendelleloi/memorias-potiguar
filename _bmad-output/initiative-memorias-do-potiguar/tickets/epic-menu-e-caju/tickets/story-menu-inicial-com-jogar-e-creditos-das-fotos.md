---
id: 1
type: story
title: "Menu inicial com Jogar e Créditos das fotos"
parent: epic-menu-e-caju
covers: [R1, R2]
after: []
refined: false
hitl: false
risk: low
---

# Menu inicial com Jogar e Créditos das fotos

## Description

O jogo passa a abrir num menu com o Caju, em vez de cair direto na história da Fase 1. Do menu o aluno começa a jogar ou vê os créditos de todas as fotos, montados a partir dos `level.json`.

## Requirements

1. **Menu ao abrir** (R1)
   **Given** o jogo recém-aberto
   **When** a página carrega
   **Then** aparece o menu com o nome do jogo, o Caju e os botões "Jogar" e "Créditos das fotos"
   **And** o foco está no título e as etapas da fase (História, Puzzle...) não aparecem

2. **Jogar** (R1)
   **Given** o menu aberto
   **When** o aluno escolhe "Jogar"
   **Then** abre a história da Fase 1, como hoje

3. **Créditos das fotos** (R2)
   **Given** o menu aberto
   **When** o aluno escolhe "Créditos das fotos"
   **Then** aparece uma lista com uma linha por foto: miniatura, lugar, fase, autor, licença e o link "ver a foto original"
   **And** cada miniatura tem o mesmo texto alternativo da foto na fase

4. **Créditos vêm do conteúdo** (R2)
   **Given** uma fase nova com `photo` no `level.json`
   **When** ela é registrada em `levels/index.ts`
   **Then** a foto aparece na tela de créditos sem mudar código
   **And** fases sem `photo` não geram linha

5. **Voltar ao menu** (R1)
   **Given** a tela de créditos ou qualquer etapa de uma fase
   **When** o aluno escolhe "Menu" no topo
   **Then** volta ao menu
   **And** se estiver no meio do puzzle ou do minijogo, a própria página pergunta antes, sem caixa de diálogo do navegador

6. **Acessível e offline** (C1, C3)
   **Given** só o teclado, ou a rede desligada depois do build
   **When** o aluno navega pelo menu e pelos créditos
   **Then** tudo funciona com Tab e Enter, foco visível e botões de pelo menos 44 px
   **And** "Ouvir" lê o menu em voz alta quando a voz está ligada

## Boundaries

- Must not change: o fluxo história → puzzle → minijogo → reflexão e os gabaritos das fases.
- Must not change: "Próxima fase" na tela final continua indo para a fase seguinte.
- Touch point: escolher fase e progresso salvo — epic-mapa-do-rn, que depois troca o destino de "Jogar".

## References

- parent — _bmad-output/initiative-memorias-do-potiguar/tickets/epic-menu-e-caju/epic-menu-e-caju.md, Requirements R1 e R2
- code — src/app.ts (telas), src/ui/photo.ts (crédito da foto), src/content/types.ts (`Photo`)

## Notes

- Assumption: a tela de créditos traz, abaixo das fotos, uma linha curta dizendo que ilustrações e Caju são da equipe (CC BY-SA 4.0) e que as fontes são OFL, apontando para o `CREDITS.md` do repositório.
- Assumption: a lista de créditos sai de uma função pura sobre `loadLevels()`, com teste.
