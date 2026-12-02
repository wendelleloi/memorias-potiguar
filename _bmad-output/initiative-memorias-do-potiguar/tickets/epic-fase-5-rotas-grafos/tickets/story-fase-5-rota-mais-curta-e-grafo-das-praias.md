---
id: 1
type: story
title: "Fase 5: rota mais curta pelo litoral sul e grafo das praias"
parent: epic-fase-5-rotas-grafos
covers: [R5]
after: []
refined: true
hitl: false
risk: medium
---

# Fase 5: rota mais curta pelo litoral sul e grafo das praias

## Description

Em Parnamirim, a Capitã Brisa (aviadora, personagem do jogo) conta que o vento levou o quinto fragmento até Pipa. O
aluno vê as cidades como vértices e as estradas como arestas com números. Anda de cidade em cidade até Pipa e procura a
rota mais curta. Ao achar, conta quantas arestas usou. Depois, conta vértices e arestas de um grafo de lugares de Pipa
e faz a atividade desplugada no caderno. Habilidade EF05CO02 (grafos), com Geografia e Matemática.

## Requirements

1. **Grafo como dado** (R5): cidades e estradas em JSON; a rota do aluno é uma lista de ids. Núcleo `core/graph`.
2. **Andar pelo grafo**: botões "Ir para" (teclado) e clique no desenho; "Voltar uma cidade" e "Recomeçar".
3. **Rota mais longa só gera feedback** (C2): ao chegar, se houver rota mais curta, a Capitã avisa e o aluno volta.
4. **Contar arestas**: ao achar a mais curta, o aluno responde quantas estradas usou.
5. **Armadilha pedagógica**: a estrada mais curta no começo leva a uma rota mais longa (gulosa soma 90, a melhor 80).
6. **Dicas em 3 níveis**: ideia; menor distância desde a partida escrita em cada cidade; solução comentada.
7. **Nada só por cor**: rota tracejada e numerada, etiquetas "você" e "chegada", lista textual das estradas.
8. **Minijogo `graph-count`**: quantos vértices, quantas arestas e qual lugar tem mais ligações; sem tempo.
9. **Desplugada para imprimir**: botão "Imprimir atividade" imprime só o grafo, as perguntas e a atividade.
10. **Experimento da reflexão**: fechar a estrada Nísia Floresta–Tibau do Sul mostra a nova menor rota e o empate.
11. **Validador**: grafo conectado, sem ligação repetida, solução é a única rota mais curta e usa ao menos 2 arestas.

## Boundaries

- Fora: custo da rota (nível Mestre). Foto do lugar (Commons bloqueado no ambiente); usa ilustração original.
- Os números das estradas são do jogo, não as distâncias reais. A tela diz isso.

## Notes

- Fatos para revisão humana: base aérea de Parnamirim como "Trampolim da Vitória" na Segunda Guerra; Barreira do
  Inferno lançando foguetes desde 1965; Pipa como praia de Tibau do Sul, com falésias e golfinhos; nomes dos lugares
  do minijogo (Lagoa Guaraíras, Praia do Madeiro, Baía dos Golfinhos, Praia do Centro, Chapadão, Praia do Amor).
- BNCC EF05CO02 fica `verify: true` até conferência.
