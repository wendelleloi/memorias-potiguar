# Como contribuir

Este guia vale para toda a equipe, inclusive quem está começando em jogos. Em dúvida, abra uma issue ou pergunte antes.

## Fluxo de trabalho

1. Pegue uma issue (ou abra uma) e avise no comentário que vai fazer.
2. Crie uma branch a partir da `main`: `tipo/descricao-curta`
   - `feat/fase-2-cadeados`, `fix/dica-2-nao-aparece`, `docs/guia-do-professor`, `content/fase-3-texto`.
3. Faça commits pequenos, em português, no formato `tipo: o que mudou`
   (`feat: motor logic-locks`, `fix: corrige giro do Caju`, `content: revisa datas da fase 1`).
4. Antes de abrir o Pull Request: `npm run check` precisa passar.
5. Abra o PR para a `main` preenchendo o modelo. Peça revisão de **uma pessoa**.
6. Resolva os comentários, faça *squash merge* e apague a branch.

A `main` está sempre jogável. Nunca faça push direto nela (ative a proteção de branch no GitHub: exigir PR, 1 aprovação
e CI verde).

## Divisão de trabalho sugerida

Cada motor e cada fase são independentes, então a equipe pode trabalhar em paralelo sem conflito:

| Frente | Onde mexe | Quem costuma ser |
| ------ | --------- | ---------------- |
| Motor de puzzle novo | `src/engines/<motor>/`, tipo em `content/types.ts` | Desenvolvedores |
| Conteúdo das fases | `src/content/levels/<fase>/` | Professores e desenvolvedores |
| Arte e áudio | `src/ui/art.ts`, `public/`, `CREDITS.md` | Design |
| Acessibilidade | `src/a11y/`, revisão de teclado e leitor de tela | Todos revisam |
| Guia do professor e material desplugado | `docs/` | Professores |

Evite dois PRs mexendo no mesmo arquivo ao mesmo tempo. Os arquivos compartilhados mais sensíveis são
`src/content/types.ts`, `src/content/validate.ts`, `src/engines/index.ts` e `src/content/levels/index.ts`: avise no
chat antes de mudá-los e faça PRs curtos.

## Regras do código

- `src/core/` **nunca** importa DOM, CSS ou conteúdo. Lógica nova do jogo nasce lá, com teste.
- Nada de `eval` nem `new Function`. O programa do aluno é dado (lista de comandos), nunca código executável.
- Todo texto vindo de JSON entra na tela com `esc()` (de `src/ui/dom.ts`) quando usar `innerHTML`.
- Texto de interface em português do Brasil, frases curtas. Textos comuns ficam em `src/i18n/pt-BR.ts`.
- Cor nunca é a única informação: sempre ícone ou texto junto.
- Tudo precisa funcionar por teclado e sem limite de tempo. Erro do aluno nunca tira ponto.
- Sem telemetria e sem dados pessoais de crianças (LGPD). Progresso só no navegador.

## Regras do conteúdo

- Todo fato (data, nome, número) precisa de **fonte aberta** citada no `level.json` e a revisão de um professor.
- Códigos da BNCC ficam com `verify: true` até alguém conferir na BNCC Computação e no currículo do RN.
- Imagens, fontes e sons só com licença compatível (veja `CREDITS.md`). Registre no mesmo PR.
- Evite estereótipos. Temas sensíveis (escravidão, abolição) pedem linguagem factual e respeitosa e revisão extra.

## Revisão de PR (checklist)

- [ ] `npm run check` passou e a CI está verde.
- [ ] Testei no navegador (`npm run dev`), em tela de computador e de celular.
- [ ] Naveguei pelo teclado (Tab, Enter) na parte que mudei.
- [ ] Texto novo está em pt-BR, curto e sem erro de ortografia.
- [ ] Fatos têm fonte; assets têm licença e crédito.
- [ ] Docs atualizadas se mudei o schema, um motor ou o fluxo.

## Usando o Claude no projeto

Leia `CLAUDE.md` (contexto do projeto para assistentes de IA). A skill **level-designer** gera e valida fases novas.
Todo conteúdo gerado por IA passa pela mesma revisão humana de fatos que o conteúdo escrito à mão.
