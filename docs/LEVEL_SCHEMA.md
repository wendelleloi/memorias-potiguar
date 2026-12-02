# Formato das fases (`level.json`)

Cada fase mora em `src/content/levels/NN-cidade-tema/level.json`. A pasta e o campo `id` têm o mesmo nome.
Depois de criar, registre em `src/content/levels/index.ts` e rode `npm run validate:levels`.
O validador (`src/content/validate.ts`) é a fonte da verdade e explica os erros em português.

## Campos comuns (todo motor)

| Campo | Tipo | Regra |
| ----- | ---- | ----- |
| `schemaVersion` | `1` | Fixo. |
| `id` | texto | `NN-cidade-tema`, igual ao nome da pasta. |
| `engine` | texto | Motor implementado (`program-grid`, `logic-locks`, `loop-track`, `list-fair`, `route-graph` ou `decompose`). |
| `order` | inteiro | Posição no jogo (1 a 6). Único. |
| `title`, `city` | texto | Título da fase e cidade. |
| `map` | objeto | `{ "lat": -5.795, "lon": -35.209 }`: sede do município, em graus (aproximado). Põe a fase no mapa do RN; o validador recusa pontos fora do estado. |
| `skills` | lista | `{ code, label, verify }`. Código no formato `EF05CO04`. Mantenha `verify: true` até conferir na BNCC. |
| `interdisciplinary` | lista | Ex.: `["História"]`. |
| `story.intro` | lista de textos | Parágrafos curtos. |
| `story.dialogue` | objeto (opcional) | Fala de um personagem: `{ who, avatar, text }`. `avatar` é `caju`, `salino`, `linha`, `brisa` ou `lume`. Mesma regra de 25 palavras por frase. |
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
  "instruction": "O caminhão precisa levar 24 sacas. O carrinho leva 6 sacas por viagem. Quantas viagens ele faz?",
  "source": "Fonte dos fatos da fase. Os números do problema podem ser inventados, diga isso.",
  "total": 24,
  "groupSize": 6,
  "itemName": "sacas",
  "groupName": "viagem",
  "groupNamePlural": "viagens"
}
```

O aluno divide `total` por `groupSize` olhando o desenho (uma linha por grupo) e depois confere pela multiplicação.
`total` deve ser divisível por `groupSize`, ter no máximo 60 e dar de 2 a 10 grupos.

## Minijogo `memory`

```json
{
  "type": "memory",
  "instruction": "Vire duas cartas por vez e ache os pares de padrões de bordado.",
  "source": "Fonte aberta dos fatos (obrigatória)",
  "pairs": [{ "id": "flor", "pattern": "flor", "label": "Flor", "explanation": "A mesma pétala se repete seis vezes." }]
}
```

- De 3 a 8 pares, cada um com um `pattern` diferente. `pattern` é a chave do desenho em `BORDADO_ART`
  (`src/ui/art.ts`); um teste confere que o desenho existe.
- `explanation` aparece ao formar o par. Sem tempo e sem contagem de erros.

## Minijogo `graph-count`

```json
{
  "type": "graph-count",
  "instruction": "Conte os pontos e as ligações deste grafo.",
  "source": "Fonte aberta dos lugares (obrigatória)",
  "graph": {
    "vertices": [{ "id": "centro", "label": "Praia do Centro", "x": 170, "y": 150 }],
    "edges": [{ "a": "centro", "b": "amor" }]
  },
  "unplugged": "Atividade para fazer no caderno (aparece também na versão impressa)."
}
```

- O aluno responde quantos vértices e quantas arestas há e qual vértice tem mais ligações.
- Até 8 vértices e ao menos 3 arestas. Um único vértice pode ter o maior número de ligações.
- `x` vai de 20 a 380 e `y` de 20 a 280 (o desenho tem 400 x 300). Na metade esquerda o nome fica à esquerda do
  ponto; na direita, à direita. O botão "Imprimir atividade" imprime só o grafo, as perguntas e a atividade.

## Minijogo `flowchart`

```json
{
  "type": "flowchart",
  "instruction": "Coloque as etapas na ordem certa, do início ao fim.",
  "source": "De onde vêm as etapas (obrigatória)",
  "start": "Chegar à praia",
  "end": "O Farol acende",
  "steps": [
    { "text": "Escolher o caminho mais curto" },
    { "text": "Todos os fragmentos estão no lugar?", "decision": { "no": "Não: volte e confira a lista." } }
  ],
  "shuffle": [1, 0]
}
```

- `steps` já vem na ordem certa (3 a 7 etapas); `shuffle` é a ordem inicial e não pode estar certa.
- Uma etapa com `decision` vira pergunta (losango) e mostra a saída "não". O aluno usa Subir e Descer (teclado e toque).
- O botão "Imprimir fluxograma" imprime só o fluxograma.

## Motor `decompose`

O problema grande é quebrado em partes. Passo 1: o aluno escolhe a habilidade de cada parte (`sequencia`, `logica`,
`lista` ou `grafo`). Passo 2: resolve cada parte, colocando em ordem (`order`) ou escolhendo uma opção (`choice`).

```json
{
  "problem": "Reacender o Farol da Memória.",
  "parts": [
    {
      "id": "rota",
      "title": "A rota até o Farol",
      "text": "Da praia até o Farol há três caminhos. É preciso escolher o mais curto.",
      "skill": "grafo",
      "why": "É um grafo: os lugares são vértices e os caminhos são arestas.",
      "task": {
        "type": "choice",
        "question": "Qual caminho é o mais curto?",
        "options": [{ "text": "Pela duna: 4 e 5", "correct": true, "feedback": "Isso! 4 + 5 = 9." }]
      }
    },
    {
      "id": "luz",
      "skill": "sequencia",
      "task": { "type": "order", "question": "Coloque os passos em ordem.", "items": ["Subir", "Abrir", "Girar"], "shuffle": [2, 0, 1] }
    }
  ],
  "solutionNotes": ["Uma frase por parte."]
}
```

- De 2 a 4 partes, cada uma com uma habilidade diferente. `choice` tem 2 a 4 opções e exatamente uma certa.
- `order`: `items` na ordem certa (ao menos 3) e `shuffle` diferente dela.
- A dica 3 mostra a solução do passo atual e oferece "Classificar por mim" ou "Resolver as partes por mim".

## Tela de álbum e trajeto

Abre pelo menu, pelo mapa e pela tela final. Desenha as fases concluídas no mapa do RN, ligadas na ordem em que o
aluno jogou (o trajeto como grafo), e mostra os cartões do álbum. Não precisa de campo novo no JSON.

## Motor `route-graph`

Cidades são vértices e estradas são arestas com distância. O aluno anda de cidade em cidade (botões "Ir para" ou
clique no desenho) até a chegada. Se a rota não for a mais curta, recebe aviso e pode voltar. Ao achar a mais curta,
responde quantas estradas (arestas) usou.

```json
{
  "graph": {
    "vertices": [{ "id": "par", "label": "Parnamirim", "x": 150, "y": 30 }],
    "edges": [{ "a": "par", "b": "nis", "km": 25 }]
  },
  "from": "par",
  "to": "pip",
  "solution": ["par", "nis", "tib", "pip"],
  "solutionNotes": ["Frases da solução comentada."],
  "reflection": { "experiment": { "type": "closeRoad", "a": "nis", "b": "tib" } }
}
```

- `km` são números do jogo, não distâncias reais (a tela avisa). O grafo precisa ser conectado e sem ligação repetida.
- `solution` **é conferida nos testes**: precisa ser a rota mais curta, e ela precisa ser a única (sem empate).
- A menor rota precisa usar ao menos 2 estradas. A dica 2 mostra a menor distância até cada cidade.
- O experimento `closeRoad` fecha uma estrada e mostra a nova menor rota (e quantas rotas empatam).

## Motor `list-fair`

Uma lista de peças com posições numeradas (a barraca da feira). O aluno cumpre missões em ordem com três operações,
que são dados: `insert` (peça e posição), `remove` (posição) e `find` (peça, busca da posição 1 em diante).

```json
{
  "items": [{ "id": "toalha", "label": "toalha bordada", "icon": "🧵" }],
  "initial": ["chapeu", "queijo", "novelo", "doce", "queijo"],
  "maxLength": 7,
  "missions": [
    { "type": "edit", "text": "Coloque a toalha bordada na posição 3.", "target": ["chapeu", "queijo", "toalha", "novelo", "doce", "queijo"] },
    { "type": "find", "text": "Busque o doce de leite na lista.", "item": "doce" }
  ],
  "solution": [[{ "op": "insert", "item": "toalha", "at": 3 }], [{ "op": "find", "item": "doce" }]],
  "solutionNotes": ["Uma frase por missão."]
}
```

- `edit` se cumpre quando a lista fica igual a `target`; `find`, quando o aluno busca a peça certa.
- `solution` tem uma lista de operações por missão e **é executada nos testes**: precisa cumprir todas, em ordem.
- A lista inicial não pode já cumprir a primeira missão. `icon` é decorativo: o nome é a informação.
- Inserir aceita da posição 1 até o fim + 1 (sem buraco); a barraca não passa de `maxLength`.

## Motor `loop-track`

Um carrinho anda por uma fila de tanques e coleta sal. O aluno monta um programa em árvore com blocos que podem ficar
dentro de outros (`repeat` e `ifSalt`).

```json
{
  "track": { "tanks": ".TT.T.T." },
  "legend": { ".": "tanque vazio", "T": "tanque com sal" },
  "allowedBlocks": ["forward", "collect", "repeat", "ifSalt"],
  "maxBlocks": 6,
  "maxRepeat": 9,
  "maxSteps": 100,
  "goalCondition": { "type": "collectAll" },
  "solution": [
    { "op": "repeat", "times": 6, "body": [{ "op": "forward" }, { "op": "ifSalt", "then": [{ "op": "collect" }] }] }
  ],
  "solutionNotes": [{ "from": 0, "to": 0, "text": "Repita 6 vezes..." }]
}
```

- `tanks`: um caractere por tanque. `.` vazio, `T` com sal. O carrinho começa no primeiro tanque e só anda para a direita.
- Blocos: `forward` (andar 1 tanque), `collect` (coletar), `repeat` (`times` e `body`), `ifSalt` (`then`).
- Vence quem coleta todo o sal (a execução para na hora). Passar do último tanque e coletar onde não há sal são erros
  com mensagem própria.
- `maxBlocks` conta todos os blocos, inclusive os de dentro. `solution` deve usar no máximo 70% dele.
- `maxSteps` conta comandos executados e voltas de repetição.
- O validador exige que a fase **precise** de `repeat` (o mesmo caminho bloco a bloco não pode caber em `maxBlocks`) e de
  `ifSalt` (sem a condição a `solution` precisa falhar, esse é o erro instrutivo).
- `solutionNotes`: `from` e `to` contam os blocos da `solution` em pré-ordem (o bloco, depois os filhos).
- `reflection.experiment` pode ser `{ "type": "removeCondition" }`: roda o programa do aluno sem os "se houver sal".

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

## Ao criar uma fase

1. Rascunhe o puzzle em linguagem simples (objetivo, regra, erro instrutivo, solução).
2. Pesquise os fatos e cite a fonte. Não invente datas.
3. Escreva o JSON, registre, rode `npm run check`, jogue a fase no navegador.
4. Peça revisão de um professor para fatos, BNCC e sensibilidade do tema.
