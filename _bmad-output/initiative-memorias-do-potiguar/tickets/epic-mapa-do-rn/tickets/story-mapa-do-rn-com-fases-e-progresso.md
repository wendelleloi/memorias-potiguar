---
id: 1
type: story
title: "Mapa do RN com fases desbloqueadas e progresso salvo"
parent: epic-mapa-do-rn
covers: [R6]
after: []
refined: true
hitl: false
risk: medium
---

# Mapa do RN com fases desbloqueadas e progresso salvo

## Description

"Jogar", no menu, passa a abrir um mapa simplificado do Rio Grande do Norte. Cada fase é um ponto na sua cidade. A
Fase 1 começa aberta; cada fase concluída abre a seguinte. O progresso fica só no navegador (sem conta, sem dados
pessoais).

## Requirements

1. **Mapa ao jogar** (R6)
   **Given** o menu
   **When** o aluno escolhe "Jogar"
   **Then** aparece o mapa do RN com um ponto por fase, com número e nome da cidade
   **And** cada ponto diz em texto se a fase está concluída, aberta ou trancada (nunca só por cor)

2. **Desbloqueio em ordem** (R6)
   **Given** nenhuma fase concluída
   **When** o mapa abre
   **Then** só a Fase 1 pode ser escolhida
   **And** ao chegar à tela final de uma fase, ela fica concluída e a seguinte se abre

3. **Progresso salvo** (R6, C6)
   **Given** fases concluídas
   **When** o aluno fecha e reabre o navegador
   **Then** o mapa mostra o mesmo progresso
   **And** só se guarda a lista de fases concluídas (`localStorage`), nada sobre o aluno

4. **Teclado e leitor de tela** (C1)
   **Given** só o teclado
   **When** o aluno navega pelo mapa
   **Then** cada fase é um botão real, em ordem, e a lista também existe em texto ao lado do desenho

5. **Posição vem do conteúdo**
   **Given** um `level.json` com `map: { "lat": ..., "lon": ... }`
   **When** a fase é registrada
   **Then** o ponto aparece no lugar certo sem mudar código, e o validador recusa coordenadas fora do RN

6. **Recomeçar**
   **Given** progresso salvo
   **When** o aluno escolhe "Apagar meu progresso"
   **Then** a própria página pede confirmação e, confirmando, volta só a Fase 1 aberta

## Boundaries

- Fora: as rotas entre cidades e o trajeto como grafo (epic-fase-5-rotas-grafos e Fase 6).
- Fora: contas e sincronização entre aparelhos.
- O desenho do estado é uma ilustração simplificada, fora de escala, e diz isso na tela.

## Notes

- O épico dizia esperar a Fase 5; wendell pediu o mapa agora. Esta história entrega mapa e progresso; o grafo de
  rotas entra depois, por cima do mesmo mapa.
- Coordenadas das sedes municipais aproximadas, para revisão humana.
