# Roadmap

Marque cada item e transforme em issue. Itens da mesma fase podem ser feitos em paralelo por pessoas diferentes.

## Marco 0: fundação (feito)

- [x] Núcleo do interpretador com testes
- [x] Validador de fases (checklist da skill `level-designer` em código)
- [x] Motor `program-grid`, minijogo `timeline`, telas de história e reflexão
- [x] Fase 1 jogável (Natal e o Forte dos Reis Magos)

## Marco 1: infraestrutura da equipe

- [ ] Criar o repositório no GitHub, ativar proteção da `main` e o GitHub Pages (fonte: GitHub Actions)
- [ ] `npm install` e commit do `package-lock.json`; trocar `npm install` por `npm ci` nos workflows
- [ ] Rodar `npm run format` uma vez e passar a exigir `format:check` na CI
- [ ] Hospedar as fontes localmente (funcionar 100% offline) e adicionar PWA (`vite-plugin-pwa`)
- [ ] Testes de interface com Playwright (fluxo da Fase 1 em desktop e celular)
- [ ] Revisão de acessibilidade com leitor de tela (NVDA ou VoiceOver) e só teclado

## Marco 2: fases

| Fase | Mecânica | Motor | Depende de |
| ---- | -------- | ----- | ---------- |
| 2 Mossoró | Lógica NÃO/E/OU | `logic-locks` (feito) | Núcleo `core/logic` (feito) |
| 3 Macau e Guamaré | Repetição e condição | `loop-track` (feito, editor de blocos próprio, sem Blockly) | Núcleo `core/track` (feito) |
| 4 Seridó | Listas | `list-fair` (feito, com minijogo `memory`) | Núcleo `core/list` (feito) |
| 5 Pipa e Parnamirim | Grafos e rotas | `route-graph` (feito, com minijogo `graph-count` e atividade desplugada) | Núcleo `core/graph` (feito) |
| 6 Farol da Memória | Decomposição | `decompose` (feito, com minijogo `flowchart` e tela de álbum e trajeto) | Núcleo `core/decompose` (feito) |

Cada fase também precisa de: minijogo, cartão de álbum, revisão histórica e pedagógica, e a versão desplugada.

## Marco 3: pedagogia e escola

- [ ] Mapa do RN navegável com fases desbloqueadas por progressão
- [ ] Salvar progresso no navegador (`localStorage`) e exportar um relatório do aluno em arquivo
- [ ] Guia do professor por fase (objetivo, BNCC, gabarito, debate) em `docs/`
- [ ] Material desplugado em PDF (cartas, mapas impressos)
- [ ] Modo em duplas (piloto e navegador)
- [ ] Voz: áudios pré-gravados como plano B (Piper TTS ou gravação)
- [ ] Nível Mestre (6º ano): EF06CO01 e EF07CO04
- [ ] Teste com uma turma real e ajustes

## Perguntas em aberto

- Licença do código: MIT ou GPL-3.0?
- Conferir os códigos da BNCC Computação e do currículo do RN.
- Quem revisa os fatos históricos de cada cidade?
