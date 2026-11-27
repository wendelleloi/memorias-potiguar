# Formato das fases (`level.json`)

Cada fase mora em `src/content/levels/NN-cidade-tema/level.json`. A pasta e o campo `id` têm o mesmo nome.
Depois de criar, registre em `src/content/levels/index.ts` e rode `npm run validate:levels`.
O validador (`src/content/validate.ts`) é a fonte da verdade e explica os erros em português.

## Campos comuns (todo motor)

| Campo | Tipo | Regra |
| ----- | ---- | ----- |
| `schemaVersion` | `1` | Fixo. |
| `id` | texto | `NN-cidade-tema`, igual ao nome da pasta. |
| `engine` | texto | Motor implementado (hoje `program-grid`). |
| `order` | inteiro | Posição no jogo (1 a 6). Único. |
| `title`, `city` | texto | Título da fase e cidade. |
| `skills` | lista | `{ code, label, verify }`. Código no formato `EF05CO04`. Mantenha `verify: true` até conferir na BNCC. |
| `interdisciplinary` | lista | Ex.: `["História"]`. |
| `story.intro` | lista de textos | Parágrafos curtos. |
| `story.place` | texto | História local, 30 a 60 s de leitura. |
| `goal` | texto | Objetivo do puzzle em uma frase. |
| `hints` | 3 itens | `level` 1 `concept`, 2 `visual`, 3 `solution`. A dica 1 nunca entrega a resposta. |
| `minigame` | objeto | Veja abaixo. |
| `reflection` | objeto | `question`, `prompt` e `experiment` opcional. |
| `album` | objeto | `title`, `text` (2 a 4 frases) e `art` (chave em `src/ui/art.ts`). |
| `assessment` | objeto | `rubric` com 3 níveis e `discussion` com ao menos 1 pergunta. |

Frases com mais de 25 palavras são recusadas (leitura em voz alta no 5º ano).

## Minijogo `timeline`

```json
{
  "type": "timeline",
  "instruction": "Coloque os acontecimentos na ordem...",
  "source": "Fonte aberta dos fatos (obrigatória)",
  "events": [{ "text": "...", "year": 1598, "date": "6 de janeiro de 1598" }],
  "shuffle": [2, 0, 3, 1]
}
```

`events` já na ordem cronológica correta. `shuffle` é uma permutação dos índices e nunca pode estar na ordem certa.

## Motor `program-grid`

```json
{
  "grid": { "rows": ["#######", "#ED.K.#", "#####.#", "#S....#", "#######"] },
  "legend": { "#": "parede", "S": "início", "K": "chave", "D": "porta trancada", "E": "saída", ".": "chão" },
  "startDir": "E",
  "allowedBlocks": ["forward", "turnLeft", "turnRight", "pickKey"],
  "maxBlocks": 20,
  "maxSteps": 100,
  "goalCondition": { "type": "reach", "target": "E" },
  "solution": ["forward", "..."],
  "solutionNotes": [{ "from": 0, "to": 3, "text": "Quatro passos para a direita." }]
}
```

- Grade: `#` parede, `.` chão, `S` início, `K` chave, `D` porta, `E` saída. Exatamente um de cada `S K D E`.
- `startDir`: `N`, `E`, `S` ou `W`.
- `solution` **é executada nos testes** e precisa vencer a fase. Deve usar no máximo 70% de `maxBlocks`
  (folga para o aluno errar e ajustar).
- `solutionNotes` cobre todos os passos da solução, em ordem, sem buracos.
- Inclua um erro instrutivo possível (bater na parede, porta sem chave).

## Ao criar uma fase

1. Rascunhe o puzzle em linguagem simples (objetivo, regra, erro instrutivo, solução).
2. Pesquise os fatos e cite a fonte. Não invente datas.
3. Escreva o JSON, registre, rode `npm run check`, jogue a fase no navegador.
4. Peça revisão de um professor para fatos, BNCC e sensibilidade do tema.
