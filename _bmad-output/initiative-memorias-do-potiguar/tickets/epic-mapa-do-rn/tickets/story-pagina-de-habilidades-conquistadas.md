---
id: 2
type: story
title: "Página de habilidades conquistadas"
parent: epic-mapa-do-rn
covers: [R6]
after: [{ entry: 1, needs: "progresso salvo no navegador" }]
refined: true
hitl: false
risk: low
---

# Página de habilidades conquistadas

## Description

Uma página, aberta pelo menu e pelo mapa, junta as habilidades de todas as fases. Mostra o que o aluno já conquistou e
o que ainda vem, sem nota nem pontuação (C2).

## Requirements

1. **Abrir pelo menu e pelo mapa**
   **Given** o menu ou o mapa
   **When** o aluno escolhe "Minhas habilidades"
   **Then** abre a página, com o foco no título

2. **Tudo que o jogo ensina**
   **Given** as fases registradas
   **When** a página abre
   **Then** aparece uma linha por habilidade do `level.json` (sem repetir a mesma habilidade), com a fase e a cidade
   **And** as áreas interdisciplinares aparecem junto da fase

3. **Conquistadas em texto**
   **Given** fases concluídas
   **When** a página abre
   **Then** cada habilidade diz "Conquistada" ou "A conquistar" em texto, com ícone; a cor só reforça
   **And** um resumo diz "Você conquistou N de M habilidades"

4. **Sem nota** (C2)
   **Then** não há pontos, estrelas nem porcentagem

5. **Código BNCC com marcador**
   **Given** `verify: true`
   **Then** o código aparece com a observação "a conferir"

## Boundaries

- A tela final de cada fase continua mostrando as habilidades daquela fase.
- Fora: exportar o progresso para o professor (roadmap).
