---
id: 1
type: story
title: "Fase 6: Farol da Memória, decomposição, fluxograma e fechamento"
parent: epic-fase-6-farol
covers: [R7]
after: []
refined: true
hitl: false
risk: high
---

# Fase 6: Farol da Memória, decomposição, fluxograma e fechamento

## Description

Tica e Caju voltam para perto de Natal com cinco fragmentos. O Vigia Lume (guarda do Farol, personagem do jogo)
explica que reacender o Farol é um problema grande demais para uma vez só. O aluno quebra o problema em quatro partes,
diz que habilidade cada uma usa (sequência, lógica, lista, grafo) e resolve cada parte. Depois monta o fluxograma da
missão. No fechamento, vê o trajeto como grafo no mapa do RN e o álbum com os seis cartões. Habilidade EF15CO04.

## Requirements

1. **Decompor** (R7): o problema grande aparece como raiz; as quatro partes, como folhas. Cada parte é classificada.
2. **Resolver as partes**: rota mais curta (escolha), porta com E e NÃO (escolha), fragmentos na ordem da viagem
   (ordenar) e passos para acender a luz (ordenar).
3. **Erro só gera feedback** (C2): classificação errada é marcada por parte; posição errada é marcada na lista.
4. **Teclado e toque**: listas com botões Subir e Descer (sem arrastar); o foco segue o item movido.
5. **Dicas em 3 níveis** por passo, a terceira com a solução e "fazer por mim".
6. **Minijogo `flowchart`**: etapas entre Início e Fim, com uma pergunta em losango e a saída "não". Pode ser impresso.
7. **Fechamento**: tela "Álbum e trajeto" (menu, mapa e tela final) com as fases ligadas na ordem jogada e os cartões.
8. **Conteúdo em JSON**, validado: uma opção certa por escolha, embaralhamento válido, uma habilidade por parte.

## Boundaries

- Fora: novos motores além do de decomposição. Foto do Farol de Mãe Luíza (Commons bloqueado); usa ilustração.

## Notes

- O Farol da Memória é fictício, inspirado no Farol de Mãe Luíza; no mapa fica ao norte de Natal para não cobrir a Fase 1.
- Fatos para revisão humana: Farol de Mãe Luíza no alto de um morro perto do mar; aniversário de Natal em 25 de dezembro.
- BNCC EF15CO04 fica `verify: true` até conferência.
