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
2. **Fases são dados.** Uma fase é um `level.json`. O mesmo motor serve a várias fases. Só uma mecânica nova exige código novo.

## Fluxo de uma fase

O jogo abre no **menu** (`screens/menu.ts`), com "Jogar" e "Créditos das fotos". A tela de créditos
(`screens/credits.ts`) é montada por `content/credits.ts` a partir do campo `photo` das fases. O botão "Menu" do
topo volta ao menu; no meio do puzzle ou do minijogo, a própria página pede confirmação antes.

`história → puzzle (motor) → minijogo → reflexão e resultado`. O `app.ts` troca as telas e guarda só o essencial:
fase atual e o `PuzzleResult` do aluno. Cada motor recebe um `host` (elemento HTML) e um `EngineContext`
(`voice` e `onComplete`). Ele desenha, anima e chama `onComplete(result)` quando o aluno vence e clica em continuar.

## O interpretador (`core/interpreter.ts`)

- `step(map, estado, comando)` executa **um** comando e devolve novo estado + evento. Função pura.
- `run(spec, programa)` executa tudo e devolve um **trace**: lista de quadros `{ i, op, before, after, ev }`.
- A interface anima o trace (execução normal) ou avança um quadro por clique ("Passo a passo").
- `maxSteps` impede execução sem fim.

## O carrinho de sal (`core/cart/`, motor `salt-cart`, Fase 3)

- O editor é o **Blockly 13** (`engines/salt-cart/blockly-editor.ts`), só `blockly/core` e mensagens pt-BR, sem
  geradores de código. Ele é carregado com `import()` só na Fase 3, para não pesar nas outras fases.
- Os blocos viram uma **AST em JSON** (`CartStmt[]`: `op`, `repeat`, `if`) que `runCart` executa. Nunca JavaScript.
- `runCart` devolve um trace com o `id` do bloco de cada passo. A interface destaca o bloco que está rodando.
- Mouse e teclado: a navegação por teclado é nativa do Blockly 13 (ver `docs/adr/0003-blockly-13-sem-plugin.md`).
  As imagens do Blockly ficam em `public/blockly-media/` para funcionar offline.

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
