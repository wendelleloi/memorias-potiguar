# ADR 0001: Pilha tecnológica

Data: 2026-11-26 · Status: aceita

## Contexto

O REA é um jogo de puzzles por turnos com muita interface (mapa, blocos, quizzes, listas), para 5º ano, em laboratórios
escolares e celulares modestos, com requisitos fortes de acessibilidade (teclado, leitura em voz alta, alto contraste)
e uso offline. A equipe vem do desenvolvimento web e é iniciante em jogos.

## Decisão

- **TypeScript + Vite**, sem framework de UI e sem engine de jogos. DOM e SVG para a interface e o tabuleiro.
- **Núcleo puro** em `src/core/`, testado com o executor nativo do Node (`node --test` com `tsx`).
- **Fases em JSON** com validador próprio e motores de puzzle reutilizáveis.
- **Blockly** (Apache 2.0) entra apenas quando houver repetição e condição (Fase 3), gerando AST em JSON.
- Hospedagem estática (GitHub Pages ou pasta local), `base: './'`.

## Alternativas consideradas

- **Godot (HTML5):** engine completa, mas o export web gera pacotes grandes, exige configuração de hospedagem e
  deixa acessibilidade por teclado e leitor de tela mais difícil.
- **Phaser:** bom para sprites e ação. Aqui, canvas dificulta acessibilidade e a maior parte da tela é interface.
  Pode voltar se houver animações complexas.
- **Framework de UI (React, Vue, Svelte):** viável. Não foi adotado para manter a barreira de entrada baixa e o
  bundle pequeno. Se a equipe preferir, os motores são isolados e podem ser reescritos um a um.
- **Vitest:** padrão com Vite, mas o executor nativo do Node dispensa dependências. Migrar é simples.

## Consequências

- Acessibilidade vem quase de graça (HTML semântico).
- Menos ferramentas para aprender; mais código manual de interface nos motores.
- A interface ainda não tem testes automáticos (roadmap).
