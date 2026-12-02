---
id: 2
type: story
title: "Caju redesenhado como caju-robô em todas as telas"
parent: epic-menu-e-caju
covers: [R3, R4]
after: []
refined: false
hitl: true
risk: medium
---

# Caju redesenhado como caju-robô em todas as telas

## Description

Hoje o Caju é uma oval laranja com capacete cinza e não lembra um caju. Ele ganha um desenho novo, que junta o fruto (corpo de caju com a castanha no alto) e um robô, escolhido por wendell entre propostas, e passa a ser usado na história, na grade, nas mensagens e no menu.

## Requirements

1. **Propostas antes de trocar** (R3)
   **Given** a história começando
   **When** o agente prepara o redesenho
   **Then** wendell recebe uma página com 2 ou 3 propostas lado a lado, cada uma em tamanho grande, na grade (32 px) e virada nas 4 direções
   **And** só a proposta aprovada entra no jogo

2. **Caju novo em todas as telas** (R3)
   **Given** a proposta aprovada
   **When** o aluno joga a Fase 1
   **Then** o Caju novo aparece na história, na grade do puzzle, no balão das mensagens e no menu
   **And** a descrição para leitor de tela continua "Caju, o robozinho em forma de caju" ou equivalente

3. **Direção sem depender de cor** (R4)
   **Given** o Caju na grade virado para N, L, S ou O
   **When** alguém olha a grade em escala de cinza
   **Then** dá para dizer para onde ele aponta pelo formato (castanha ou antena na frente)
   **And** a animação de girar e andar continua igual, sem movimento novo quando o sistema pede menos movimento

4. **Expressões** (R3)
   **Given** uma mensagem do Caju
   **When** o programa dá certo, dá erro ou o jogo começa
   **Then** o balão mostra o Caju feliz, confuso ou neutro
   **And** o texto da mensagem continua sendo a informação principal

5. **Legível e com contraste** (R4, C1)
   **Given** o Caju sobre o chão da grade e sobre o céu da história
   **When** se mede o contorno contra o fundo
   **Then** o contraste é de pelo menos 3:1

6. **Arte original** (C2)
   **Given** o PR desta história
   **When** alguém abre o `CREDITS.md`
   **Then** o Caju aparece como arte original da equipe, CC BY-SA 4.0, sem asset externo

## Boundaries

- Must not change: a grade de 64 por 64 do SPRITE com o Caju olhando para N, que o tabuleiro gira; as soluções e o movimento das fases.
- Must not change: as ilustrações do álbum das fases sem foto.

## References

- parent — _bmad-output/initiative-memorias-do-potiguar/tickets/epic-menu-e-caju/epic-menu-e-caju.md, Requirements R3 e R4
- code — src/ui/art.ts (SPRITE, heroCaju, bubbleIcon), src/engines/program-grid/board.ts (giro e posição)

## Notes

- hitl: wendell escolhe a proposta antes da troca.
- Open question: trocar "formato de cajueiro" por "formato de caju" no texto da Fase 1 entra nesta história ou no épico das Fases 1 e 2? (wendell)
