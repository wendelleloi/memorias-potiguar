# Formato das fases (`level.json`)

Cada fase mora em `src/content/levels/NN-cidade-tema/level.json`. A pasta e o campo `id` têm o mesmo nome.
Depois de criar, registre em `src/content/levels/index.ts` e rode `npm run validate:levels`.
O validador (`src/content/validate.ts`) é a fonte da verdade e explica os erros em português.

## Campos comuns (todo motor)

| Campo | Tipo | Regra |
| ----- | ---- | ----- |
| `schemaVersion` | `1` | Fixo. |
| `id` | texto | `NN-cidade-tema`, igual ao nome da pasta. |
| `engine` | texto | Motor implementado (`program-grid`, `logic-locks` ou `salt-cart`). |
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
| `photo` | objeto, opcional | Foto real do lugar. Veja abaixo. |

Frases com mais de 25 palavras são recusadas (leitura em voz alta no 5º ano).

## Foto do lugar (`photo`, opcional)

```json
{
  "file": "01-natal-forte.jpg",
  "alt": "Forte dos Reis Magos, em Natal: muralhas brancas de pedra cercadas pelo mar.",
  "author": "Alexanderps",
  "license": "Domínio público",
  "url": "https://commons.wikimedia.org/wiki/File:Forte_dos_Reis_Magos_(Natal).JPG"
}
```

- A foto aparece na história, junto ao texto do lugar, e substitui a ilustração no cartão do álbum.
  Sem `photo`, a história não muda e o álbum mostra a ilustração de `album.art`.
- `file`: `.jpg` ou `.webp` em `public/fotos/`, com até 1280 px de largura e até 250 KB (cerca de 200 KB).
  O jogo serve o arquivo, então ele abre offline.
- `alt` descreve o lugar para leitor de tela. `author`, `license` e `url` (link `https` da página do arquivo)
  aparecem como crédito embaixo da foto.
- `license` aceita `CC0`, `Domínio público`, `CC BY x.x` ou `CC BY-SA x.x`. CC BY-NC e CC BY-ND são recusadas.
- Toda foto ganha uma linha no `CREDITS.md` no mesmo PR.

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

## Minijogo `truefalse`

```json
{
  "type": "truefalse",
  "instruction": "Leia cada frase e diga se ela é verdadeira ou falsa.",
  "source": "Fonte aberta dos fatos (obrigatória)",
  "statements": [
    { "text": "...", "answer": true, "explanation": "Explicação exibida ao acertar." }
  ]
}
```

`statements` precisa de ao menos 2 afirmações, contendo pelo menos uma verdadeira (`true`) e uma falsa (`false`).

## Minijogo `math`

```json
{
  "type": "math",
  "instruction": "Ajude Seu Salino a fechar a conta do carregamento. Escreva só o número.",
  "source": "Contas criadas para a história. Os números não são dados reais das salinas.",
  "questions": [
    {
      "text": "Caju recolheu 8 montes de sal. Cada monte enche 3 sacas. Quantas sacas ele encheu?",
      "answer": 24,
      "unit": "sacas",
      "hint": "São 8 grupos de 3 sacas.",
      "explanation": "8 montes × 3 sacas = 24 sacas."
    }
  ]
}
```

- `questions` precisa de ao menos 2 contas. `answer` é um número inteiro.
- `hint` aparece quando a resposta ainda não está certa e **não pode conter o número da resposta**.
- Se os números forem inventados para a história, diga isso em `source`.

## Motor `logic-locks`

```json
{
  "switches": [{ "id": "sino", "label": "Sino", "symbol": "A", "initial": false }],
  "locks": [
    {
      "id": "tranca-nao",
      "label": "Tranca 1",
      "ruleText": "Abre quando o Sino NÃO está ligado.",
      "expr": { "op": "not", "arg": { "op": "var", "name": "sino" } }
    }
  ],
  "solution": { "sino": false },
  "solutionNotes": [{ "switchId": "sino", "value": false, "text": "..." }]
}
```

- `expr` usa apenas dados (`var`, `not`, `and`, `or`), nunca código executável.
- O estado `initial` não pode já abrir todas as trancas; `solution` é avaliada nos testes e precisa abrir todas.
- `solutionNotes` precisa cobrir todas as alavancas e bater com `solution`.
- Em `reflection.experiment`, pode usar `{ "type": "flipSwitch", "switchId": "..." }`.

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

## Motor `salt-cart`

Carrinho programado com blocos do Blockly (mouse ou teclado). Os blocos viram uma lista de comandos (dados) que o
núcleo `core/cart` executa. Nunca código.

```json
{
  "grid": { "rows": ["#######", "#S.$..#", "#####.#", "#E$...#", "#######"] },
  "legend": { "#": "água da salina", ".": "trilho", "S": "início", "E": "depósito", "$": "monte de sal" },
  "startDir": "E",
  "allowedBlocks": ["forward", "turnLeft", "turnRight", "collect", "repeat", "ifSalt"],
  "maxBlocks": 20,
  "maxSteps": 200,
  "solution": [
    { "type": "repeat", "times": 4, "body": [
      { "type": "op", "op": "forward" },
      { "type": "if", "cond": "saltHere", "body": [{ "type": "op", "op": "collect" }] }
    ] },
    { "type": "op", "op": "turnRight" }
  ],
  "solutionNotes": ["Uma frase por parte do programa."]
}
```

- Grade: `#` água, `.` trilho, `S` início, `E` depósito, `$` monte de sal. Exatamente um `S` e um `E`, ao menos um `$`.
- Chegar ao depósito encerra a execução: vence se todo o sal foi coletado.
- Comandos: `{ "type": "op", "op": "forward|turnLeft|turnRight|collect" }`,
  `{ "type": "repeat", "times": 1-20, "body": [...] }` e `{ "type": "if", "cond": "saltHere", "body": [...] }`.
- Cada bloco conta 1 em `maxBlocks` (o "repita" e o "se" contam, e os blocos de dentro também).
- `solution` **é executada nos testes**, só pode usar `allowedBlocks` e usa no máximo 70% de `maxBlocks`.
  Escolha `maxBlocks` pequeno o bastante para que o aluno precise do "repita".

## Ao criar uma fase

1. Rascunhe o puzzle em linguagem simples (objetivo, regra, erro instrutivo, solução).
2. Pesquise os fatos e cite a fonte. Não invente datas.
3. Escreva o JSON, registre, rode `npm run check`, jogue a fase no navegador.
4. Peça revisão de um professor para fatos, BNCC e sensibilidade do tema.
