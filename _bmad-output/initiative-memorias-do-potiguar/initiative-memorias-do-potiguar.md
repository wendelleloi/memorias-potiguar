---
tracker_id: ""
type: initiative
title: "Memórias do Potiguar: as 6 fases do REA jogáveis na escola"
parent: none
sources: ["_bmad-output/initiative-memorias-do-potiguar/fontes/rea-memorias-do-potiguar.md"]
companions: ["_bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md"]
after: []
risk: high
---

# Memórias do Potiguar: as 6 fases do REA jogáveis na escola

## Description

Leva o jogo do protótipo (Fases 1 e 2) ao REA completo: seis fases pelo RN com fotos reais dos lugares, mapa navegável, fechamento no Farol da Memória e o material que o professor usa em sala. Entrada: o documento do REA e as fotos da pasta "Imgs CC".

## Outcome

Turmas do 5º ano jogam as seis fases em cerca de seis aulas e o professor avalia cada habilidade de Pensamento Computacional com a rubrica de 3 níveis.

## Requirements

- R1 (REA §5, §7): cada fase mostra foto real do lugar com crédito (autor, licença, link) na história e no cartão do álbum; só licença aberta compatível.
- R2 (REA §3, §4 Fases 1-2): Fases 1 e 2 seguem o roteiro do REA (guardião local, puzzle, minijogo e reflexão previstos).
- R3 (REA §4 Fase 3): Fase 3 Macau e Guamaré jogável: carrinho de sal programado com "repita N vezes" e "se houver sal, então coletar"; minijogo de sacas por viagem (multiplicação e divisão).
- R4 (REA §4 Fase 4): Fase 4 Seridó (Caicó e Currais Novos) jogável: lista da feira com inserir, remover e buscar; minijogo de memória com padrões de bordado.
- R5 (REA §4 Fase 5): Fase 5 Pipa, Tibau do Sul e Parnamirim jogável: mapa como grafo, rota mais curta e contagem de arestas; atividade desplugada de desenhar o grafo.
- R6 (REA §5): mapa do RN navegável em que o aluno escolhe a ordem das cidades, desbloqueadas por progressão, com progresso salvo só no navegador.
- R7 (REA §3, §4 Fase 6): Fase 6 Farol da Memória jogável: missão decomposta em sequência, lógica, lista e grafo; minijogo de fluxograma; fechamento com o trajeto como grafo e o álbum das histórias.
- R8 (REA §1, §5): o professor recebe guia por fase (objetivo, BNCC, gabarito, debate) e a versão desplugada imprimível de cada fase.
- R9 (REA §5): modo em duplas com papéis de piloto e navegador que trocam de vez.
- R10 (REA §1, §2): desafios opcionais nível Mestre para o 6º ano (EF06CO01 classificar achados; EF07CO04 menor caminho e custo).

## Constraints

- C1 (REA §5, AGENTS 4): acessibilidade: textos curtos, voz alta, alto contraste, teclado completo, sem limite de tempo.
- C2 (REA §5-6, AGENTS 5): dicas em 3 níveis; erro não tira ponto; a tela final mostra habilidades conquistadas, não nota.
- C3 (REA §7, AGENTS 9): conteúdo CC BY-SA 4.0; só fotos com licença aberta compatível e linha no `CREDITS.md`.
- C4 (REA §2, AGENTS 7-8): fatos com fonte aberta e revisão humana; códigos BNCC ficam `verify: true` até conferência.
- C5 (REA §1, AGENTS 6): roda offline no navegador, sem backend e sem dados pessoais.
- C6 (REA §4): cada fase tem história de 30 a 60 s, puzzle de computação, minijogo e reflexão, em 15 a 20 min.

## Done when

- As seis fases abrem pelo mapa do RN e chegam à tela de habilidades conquistadas, com `npm run check` verde.
- Toda foto exibida tem autor, licença e link no `CREDITS.md` e na tela.
- Cada fase tem guia do professor e versão desplugada em `docs/`.
- O fechamento mostra o trajeto do aluno como grafo e o álbum com as seis histórias.
- wendell joga as seis fases do início ao fim e aprova.

## Boundaries

- Fora: infraestrutura da equipe (Marco 1 do `docs/ROADMAP.md`: CI, PWA, Playwright), salvo o que uma história precisar.
- Fora: backend, contas de aluno, telemetria e painel do professor online.
- Fora: voz pré-gravada (plano B do roadmap).
- Fora: teste com turma real (roadmap, Marco 3).
- Touch point: motor `program-grid` e interpretador — ganham repetição e condição; owner: epic-fase-3-macau-sal
- Touch point: `CREDITS.md` e `src/ui/art.ts` — fotos e créditos; owner: epic-fotos-dos-lugares
- Tracer: foto com crédito → Fase 3 com laços → Fases 4 e 5 → mapa → Farol fecha usando tudo.

## References

- source — _bmad-output/initiative-memorias-do-potiguar/fontes/rea-memorias-do-potiguar.md
- companion — _bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md
- architecture — docs/ARCHITECTURE.md; docs/adr/0001-stack.md
- roadmap — docs/ROADMAP.md, Marcos 2 e 3

## Notes

- Assumption: o conteúdo e a mecânica da Fase 1 já cobrem o REA; ela só ganha guardião e foto.
- Assumption: licença do código é MIT, como no `AGENTS.md` e no `CREDITS.md`; o REA aceita MIT ou GPL-3.0.
- Assumption: a Fase 3 usa Blockly gerando AST em JSON, como no ADR 0001.
- Assumption: o Farol da Memória é fictício; a foto do Farol de Mãe Luíza serve só de inspiração na história.
- Decision: 2026-12-02 (wendell) — a Fase 2 segue o REA: "Mossoró e a Escola da Abolição", cadeados com frases sobre a cidade e quiz de direitos e cidadania. A Fase 2 atual é reescrita.
- Decision: 2026-12-02 (wendell) — fotos vêm do Wikimedia Commons com licença aberta até chegarem as da equipe; créditos faltantes são trocados pelos do Commons. Lista em `fotos-dos-locais.md`.
- Decision: 2026-12-02 (wendell delegou) — guardiões: Fase 1 Mestre Potengi (velho jangadeiro do rio), Fase 2 Professora Aurora (professora da escola), Fase 3 Seu Salino (salineiro), Fase 4 Dona Linha (bordadeira de Caicó), Fase 5 Capitã Brisa (aviadora de Parnamirim), Fase 6 Vigia Lume (guarda do Farol).
- Decision: 2026-12-02 (wendell) — a validação é o próprio wendell jogar as fases; teste com turma real fica fora desta iniciativa.
- Decision: 2026-12-02 (wendell) — divisão em 10 épicos aprovada na ordem de `tickets/tickets.toml`; Fase 3 cedo por ser a mais arriscada.
