# Memórias do Potiguar: contexto para assistentes de IA

REA (Recurso Educacional Aberto) em HTML/TypeScript: jogo de puzzles de **Pensamento Computacional** para o
**5º ano (10 a 11 anos)**, ambientado no Rio Grande do Norte. Roda offline no navegador, sem backend.

## Comandos

- `npm run dev` servidor local · `npm run check` tipos + testes + validação das fases (rode antes de concluir)
- `npm test` · `npm run validate:levels` · `npm run build`

## Arquitetura (resumo; detalhes em docs/ARCHITECTURE.md)

- `src/core/`: lógica pura (grade, interpretador). **Proibido** importar DOM, CSS ou conteúdo. Tudo novo tem teste.
- `src/content/`: fases em JSON (`levels/NN-cidade-tema/level.json`), tipos, `validate.ts` (checklist em código) e
  registro em `levels/index.ts`.
- `src/engines/`: um motor por mecânica (`program-grid` hoje). Contrato em `engines/types.ts`.
- `src/minigames/`, `src/screens/`, `src/i18n/`, `src/a11y/`, `src/ui/`, `src/styles/`.
- Fluxo de uma fase: história → puzzle (motor) → minijogo → reflexão/resultado (`src/app.ts`).

## Regras inegociáveis

1. O programa do aluno é **dado** (lista de comandos), nunca código. Sem `eval`/`new Function`.
2. Conteúdo em JSON, lógica em TypeScript. Uma fase nova não deve exigir código novo, só um motor novo exige.
3. Texto em português do Brasil, frases curtas (até 25 palavras; o validador checa), vocabulário do 5º ano.
4. Acessibilidade: teclado completo, sem limite de tempo, nenhuma informação só por cor, leitura em voz alta.
5. Erro do aluno só gera feedback, nunca perde ponto. Tela final mostra "habilidades conquistadas", não nota.
6. Sem telemetria e sem dados pessoais de crianças. Progresso só no navegador.
7. Fatos históricos/geográficos: fonte aberta citada no JSON e revisão humana. Nunca invente datas ou nomes.
8. Códigos BNCC ficam `verify: true` até conferência humana. Não remova o marcador.
9. Licenças: código MIT, conteúdo CC BY-SA 4.0. Asset externo só com licença compatível e linha em `CREDITS.md`.
10. Texto vindo de JSON/usuário em `innerHTML` passa por `esc()`.

## Como fazer tarefas comuns

- **Fase nova:** use a skill `level-designer` (se disponível) ou siga `docs/LEVEL_SCHEMA.md`. Crie a pasta, registre em
  `src/content/levels/index.ts`, rode `npm run validate:levels` e `npm test`.
- **Motor novo:** `docs/ARCHITECTURE.md`, seção "Como criar um motor". Comece pelo núcleo em `src/core/` com testes.
  Motores atuais: `program-grid`, `logic-locks`, `loop-track`, `list-fair`, `route-graph`, `decompose`.
- **Minijogo novo:** acrescente o tipo em `content/types.ts` (`Minigame`), implemente em `src/minigames/` e adicione o
  `case` em `minigames/index.ts`. Estenda o validador.

## Estilo

TypeScript estrito, sem `any` fora de `validate.ts`. Prettier (`npm run format`). Commits em português
(`feat:`, `fix:`, `content:`, `docs:`). Mantenha PRs pequenos.
