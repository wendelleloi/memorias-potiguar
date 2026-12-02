---
id: 1
type: story
title: "Fase 4: lista da feira do Seridó e memória de bordados"
parent: epic-fase-4-serido-listas
covers: [R4]
after: []
refined: true
hitl: false
risk: medium
---

# Fase 4: lista da feira do Seridó e memória de bordados

## Description

Na feira de Caicó, a barraca de Dona Fiandeira tem uma lista de peças em posições numeradas. O aluno cumpre missões
em ordem: inserir uma peça numa posição, retirar o item repetido e buscar uma peça olhando posição por posição. Depois,
joga a memória com padrões de bordado e aprende a ver repetição e simetria. Habilidade EF05CO01 (listas), com Arte e
Matemática.

## Requirements

1. **Missões em ordem** (R4): cada missão tem uma frase curta; a próxima só aparece quando a atual se cumpre.
2. **Inserir**: escolher a peça e a posição; as peças depois dela andam uma casa. Posição fora da lista não é aceita, com explicação.
3. **Remover**: escolher a posição; as peças depois dela voltam uma casa.
4. **Buscar**: escolher a peça; a animação olha posição por posição e diz quantas olhou até achar.
5. **Erro só gera feedback** (C2): uma operação errada pode ser desfeita; "Recomeçar a missão" volta ao início dela.
6. **Dados, não código**: cada operação é um objeto (`insert`, `remove`, `find`); o núcleo `core/list` aplica e testa.
7. **Dicas em 3 níveis**, a terceira com a solução comentada.
8. **Memória de bordados**: pares de cartas com padrões originais; teclado completo, sem tempo; ao formar um par aparece uma frase sobre repetição ou simetria.
9. **Conteúdo em JSON**, validado: a solução de cada missão é executada nos testes e precisa cumpri-la.

## Boundaries

- Fora: classificar achados (nível Mestre).
- Foto do lugar fica para depois (Commons bloqueado no ambiente); usa ilustração original.

## Notes

- Fatos de Caicó e Currais Novos (bordado, Festa de Sant'Ana, Cânion dos Apertados) precisam de fonte aberta e revisão humana.
