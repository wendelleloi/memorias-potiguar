# Arquitetura

## Visão geral

```
                 ┌──────────────┐
  level.json ──▶ │ content/     │  valida (validate.ts) e entrega Level[]
                 └──────┬───────┘
                        │
              ┌─────────▼─────────┐        ┌─────────────┐
              │ app.ts (casca)    │───────▶│ screens/    │ menu, créditos, história, reflexão
              │ fluxo de uma fase │───────▶│ engines/    │ puzzle (um por mecânica)
              └─────────┬─────────┘───────▶│ minigames/  │ atividade de conhecimento
                        │                  └──────┬──────┘
                        │                         │ usam
                        ▼                         ▼
                   a11y/, i18n/, ui/         core/ (lógica pura, sem DOM)
```

Duas ideias organizam tudo:

1. **Núcleo puro.** `src/core/` contém as regras (andar, virar, pegar chave, validar vitória). Não sabe que existe tela.
   Por isso é rápido de testar (`npm test`) e a interface só "toca o filme" que o núcleo devolve.
2. **Fases são dados.** Uma fase é um `level.json`. O mesmo motor serve a várias fases. Só uma mecânica nova exige
   código novo (Fase 1: `program-grid`, Fase 2: `logic-locks`, Fase 3: `loop-track`, Fase 4: `list-fair`, Fase 5: `route-graph`, Fase 6: `decompose`).

## Fluxo de uma fase

O jogo abre no **menu** (`screens/menu.ts`, desenho em `design/menu-creditos-caju-robo.html`), com "Jogar",
"Minhas habilidades" e "Créditos das fotos". "Jogar" abre o **mapa do RN** (`screens/map.ts`): cada fase é uma cidade,
posta pelo campo `map` do `level.json`. A Fase 1 começa aberta e cada fase concluída abre a seguinte.
"Minhas habilidades" (`screens/skills.ts`) lista as habilidades de todas as fases, conquistadas ou não, sem nota.

O progresso é só a lista de fases concluídas (chegaram à reflexão). A lógica fica em `core/progress/` (pura, com
testes) e o `localStorage` em `ui/storage.ts`. Nada sobre o aluno é guardado. "Apagar meu progresso", no mapa,
pede confirmação na própria página.

A tela de créditos (`screens/credits.ts`) é montada por `content/credits.ts` a partir do campo `photo` das fases. O
botão "Menu" do topo volta ao menu; no meio do puzzle ou do minijogo, a própria página pede confirmação antes.

`história → puzzle (motor) → minijogo → reflexão e resultado`. O `app.ts` troca as telas e guarda só o essencial:
fase atual e o `PuzzleResult` do aluno. Cada motor recebe um `host` (elemento HTML) e um `EngineContext`
(`voice` e `onComplete`). Ele desenha, anima e chama `onComplete(result)` quando o aluno vence e clica em continuar.

## O interpretador (`core/interpreter.ts`)

- `step(map, estado, comando)` executa **um** comando e devolve novo estado + evento. Função pura.
- `run(spec, programa)` executa tudo e devolve um **trace**: lista de quadros `{ i, op, before, after, ev }`.
- A interface anima o trace (execução normal) ou avança um quadro por clique ("Passo a passo").
- `maxSteps` impede repetição infinita quando houver laços (Fase 3).
- Repetição e condição (Fase 3) vivem em outro núcleo, `core/track/`, que executa uma **AST em JSON**
  (`repeat`, `ifSalt`, `forward`, `collect`) e devolve um trace com o caminho de cada bloco na árvore. Nunca JavaScript
  executável. A Fase 3 usa um editor de blocos próprio (`engines/loop-track`); o Blockly só entra se um motor futuro precisar.

## Como criar um motor (ex.: `logic-locks`, Fase 2)

1. **Núcleo primeiro.** Crie `src/core/<motor>/` com tipos, regras e testes (`*.test.ts`). Sem DOM.
2. **Tipo da fase.** Em `src/content/types.ts`: acrescente o id em `EngineId`, crie `LogicLocksLevel extends LevelBase`
   e inclua no union `Level`.
3. **Validador.** Em `src/content/validate.ts`: acrescente o id em `IMPLEMENTED_ENGINES` e uma função
   `validateLogicLocks` que confira os campos e **execute a solução** no núcleo.
4. **Motor de interface.** Crie `src/engines/logic-locks/index.ts` exportando um `PuzzleEngine`
   (`mount`, `unmount` e, se quiser, `experiment`). Contrato em `src/engines/types.ts`.
5. **Registro.** Em `src/engines/index.ts`. O TypeScript acusa erro se um `EngineId` ficar sem motor.
6. **Fase de exemplo.** Crie uma fase em `src/content/levels/` que use o motor, registre e rode `npm run check`.
7. **Docs.** Descreva os campos novos em `docs/LEVEL_SCHEMA.md` e atualize a skill `level-designer`.

Dica: o motor `program-grid` é a referência. Copie a estrutura (classe de visão com estado, `dispose()` para cancelar
animações, textos em `i18n/pt-BR.ts`).

## Como criar um minijogo

`content/types.ts` (`Minigame`) → `src/minigames/<tipo>.ts` → `case` em `minigames/index.ts` → validador.

## Acessibilidade (requisitos, não extras)

- Tudo por teclado; foco visível; botões reais (nada de `div` clicável).
- Regiões `aria-live` para feedback do Caju e dos minijogos.
- Leitura em voz alta (`a11y/voice.ts`, Web Speech API). Plano B: áudios pré-gravados (roadmap).
- Contraste alto nos dois temas (`styles/tokens.css`), `prefers-reduced-motion` respeitado, sem limite de tempo.

## Decisões e limites conhecidos

- JavaScript/DOM em vez de uma engine de jogos: ver `docs/adr/0001-stack.md`.
- Sem backend. Progresso e painel do professor ainda são só da sessão atual (exportação é item do roadmap).
- Fontes vêm do Google Fonts. Para uso 100% offline é preciso hospedá-las localmente (roadmap).
- Os testes usam o executor nativo do Node (`node --test` com `tsx`), sem dependências extras. A interface ainda não
  tem testes automáticos; o fluxo completo foi verificado manualmente com Playwright (veja roadmap).
