# Memórias do Potiguar

Jogo web de exploração e puzzles pelo Rio Grande do Norte, com foco em **Pensamento Computacional** para o 5º ano
do Ensino Fundamental (REA, Recurso Educacional Aberto). Roda no navegador, sem backend e sem coletar dados.

> Status: protótipo. As **Fases 1** (Natal e o Forte dos Reis Magos) e **2** (Mossoró, Terra da Liberdade) estão jogáveis. As demais estão em
> [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Começando

Requisitos: [Node.js](https://nodejs.org) 22 ou mais novo e Git.

```bash
git clone <url-do-repositorio>
cd memorias-potiguar
npm install
npm run dev        # abre em http://localhost:5173
```

| Comando                  | O que faz                                                         |
| ------------------------ | ----------------------------------------------------------------- |
| `npm run dev`            | Servidor de desenvolvimento com recarga automática                |
| `npm run check`          | Tipos + testes + validação das fases. **Rode antes de todo PR**   |
| `npm test`               | Testes do núcleo e do conteúdo (executor nativo do Node)          |
| `npm run validate:levels`| Valida todos os `level.json` e mostra os problemas em português   |
| `npm run build`          | Gera a pasta `dist/` (site estático)                              |
| `npm run preview`        | Serve o `dist/` localmente                                        |
| `npm run format`         | Formata o código com Prettier                                     |
| `npm run deploy`         | Gera o `dist/` e publica na Cloudflare (precisa de `wrangler login`) |

### Publicar na Cloudflare

O jogo é só arquivos estáticos, publicados como Worker com assets (`wrangler.jsonc`).

- **Pela linha de comando:** `npx wrangler login` uma vez e depois `npm run deploy`.
- **Automático a cada push:** no painel da Cloudflare, *Workers & Pages → Create → Import a repository*.
  Comando de build `npm run build`, comando de deploy `npx wrangler deploy`.

## Como o projeto está organizado

```
src/
  core/        Lógica do jogo pura (grade, interpretador, lógica booleana). Sem DOM. Totalmente testada.
  content/     Fases em JSON, tipos, validador e registro (levels/index.ts).
  engines/     Motores de puzzle (um por tipo de mecânica). Hoje: program-grid, logic-locks.
  minigames/   Minijogos de conhecimento. Hoje: timeline, truefalse.
  screens/     Telas comuns a toda fase: história e reflexão/resultado.
  i18n/        Textos comuns de interface em pt-BR.
  a11y/        Leitura em voz alta e utilidades de acessibilidade.
  ui/          Utilidades de DOM e arte em SVG.
  styles/      CSS (tokens, base, jogo).
docs/          Arquitetura, schema das fases, roadmap e decisões (ADR).
scripts/       Ferramentas de linha de comando (validação das fases).
```

Leia [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) antes de mexer no código.

## Tarefas comuns

- **Criar uma fase nova (sem programar):** copie `src/content/levels/01-natal-forte/`, edite o `level.json`, registre
  em `src/content/levels/index.ts` e rode `npm run validate:levels`. Guia em
  [`docs/LEVEL_SCHEMA.md`](docs/LEVEL_SCHEMA.md).
- **Criar um motor de puzzle novo** (listas, grafos, lógica...): veja "Como criar um motor" em
  [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- **Ajustar um texto de interface:** `src/i18n/pt-BR.ts`. Texto de uma fase: o `level.json` dela.
- **Mudar o visual:** `src/styles/tokens.css`.

## Como trabalhamos juntos

Veja [`CONTRIBUTING.md`](CONTRIBUTING.md): branches curtas, Pull Request com revisão de ao menos uma pessoa, e
`npm run check` verde. Conteúdo pedagógico (fatos, BNCC) também passa por revisão de um professor.

## Licenças

Código: MIT ([`LICENSE`](LICENSE)). Conteúdo e arte: CC BY-SA 4.0 ([`LICENSE-CONTENT.md`](LICENSE-CONTENT.md)).
Créditos de terceiros em [`CREDITS.md`](CREDITS.md).
