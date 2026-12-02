<!-- Cópia em Markdown do documento do REA enviado por wendell em 2026-11-27 (uploads/hearth/d0c7b864…, .docx). Fonte de entrada da iniciativa; não editar. -->

**REA: \"Memórias do Potiguar\" (título provisório)**

Jogo de exploração e puzzles pelo Rio Grande do Norte, com foco em
Pensamento Computacional.

**1. Público-alvo**

  ---------------------------------------------------------------------------
  **Item**         **Definição**
  ---------------- ----------------------------------------------------------
  Faixa principal  5º ano do Ensino Fundamental (10 a 11 anos)

  Extensão         6º ano (11 a 12 anos), por meio de desafios opcionais
                   \"nível Mestre\"

  Pré-requisitos   Leitura básica e operações aritméticas simples. Não exige
                   conhecimento prévio de programação.

  Contexto de uso  Sala de aula com laboratório, ou celular/tablet em casa.
                   Individual ou em duplas. Pode ser jogado offline no
                   navegador.

  Duração          6 fases de 15 a 20 min, em cerca de 6 aulas de 50 min, ou
                   1 fase por semana

  Professor        Recebe um guia com objetivo, habilidade BNCC, gabarito e
                   sugestão de debate por fase
  ---------------------------------------------------------------------------

Escolhi o 5º ano porque a BNCC Computação concentra nele três
habilidades que cabem bem num mapa e num jogo de missões: grafos, lógica
booleana e algoritmos com condicionais.

**2. Habilidades da BNCC Computação trabalhadas (eixo Pensamento
Computacional)**

  -------------------------------------------------------------------------
  **Código**   **Habilidade (resumida)**         **Onde aparece no jogo**
  ------------ --------------------------------- --------------------------
  EF05CO02     Representar objetos reais         Mapa do RN como grafo de
               por **grafos** (vértices e        cidades e estradas.
               arestas) e fazer manipulações     Escolha de rotas.
               simples                           

  EF05CO03     Operações de **negação, conjunção Cadeados lógicos e
               e disjunção** (NÃO, E, OU) com    charadas das cidades
               verdadeiro/falso                  

  EF05CO04     Criar e                           Programar o personagem e o
               simular **algoritmos** com        \"carrinho de sal\" com
               sequência, repetição e **seleção  blocos de setas
               condicional**                     

  EF15CO04     **Decomposição** de problemas     Chefe final: dividir a
               complexos em partes menores       missão em etapas

  EF05CO01     **Listas**: organizar itens em    Missão do
               sequência, inserir, remover,      arquivo/biblioteca e fila
               buscar                            de embarque

  EF06CO01     **Classificar** informações em    Catalogar achados por
               coleções e tipos de dados (nível  categoria
               Mestre)                           

  EF07CO04     Propriedades básicas de grafos    Menor caminho e custo da
               (nível Mestre, enriquecimento)    rota
  -------------------------------------------------------------------------

Habilidades de Matemática, Geografia e História entram como contexto,
não como foco de avaliação do REA. O professor deve conferir os códigos
da BNCC geral e do currículo do RN antes de citá-los no documento final.

**3. Storytelling didático**

**Premissa**

Tica, uma criança curiosa, visita o avô em Natal. Na varanda, o avô
guarda o **Mapa-Memória**, um mapa antigo que \"lembra\" as histórias do
estado. Uma noite acontece o **Apagão do Esquecimento**: o mapa se parte
em 6 fragmentos que voam para 6 lugares do RN, e as histórias de cada
lugar começam a sumir.

Tica ganha a ajuda de **Caju**, um robozinho com formato de cajueiro.
Ele obedece apenas a instruções precisas (algoritmos) e só abre portas
se a lógica estiver certa. Isso dá uma razão narrativa para que o
jogador tenha de programar, decompor e raciocinar.

**Objetivo final**

Reunir os 6 fragmentos e reacender o **Farol da Memória** para restaurar
o mapa antes do amanhecer de 25 de dezembro, aniversário de Natal.

**Vilão**

O **Apagão** não é uma pessoa. Ele é a personificação do esquecimento.
Cada fase vencida devolve uma história ao mapa, o que reforça a
valorização da cultura local.

**Estrutura narrativa**

1.  **Chamado:** o mapa se parte e Caju acorda.

2.  **Jornada:** 6 destinos, cada um com um guardião local (personagem
    > inspirado na cultura da região) que propõe um desafio.

3.  **Crise:** o último fragmento só se encaixa se o jogador combinar
    > tudo o que aprendeu.

4.  **Retorno:** o mapa restaurado mostra o caminho percorrido como um
    > grafo, e o jogador vê o que construiu.

**4. Roteiro de fases**

Cada fase tem: uma história local (30 a 60 s de texto curto), um puzzle
principal de computação, um minijogo de conhecimento e uma reflexão
final.

**Fase 1: Natal e o Forte dos Reis Magos (Introdução e sequências)**

-   **Contexto:** o Forte fica na foz do Rio Potengi, ligado à fundação
    > da cidade (fim do século XVI).

-   **Puzzle principal:** Caju precisa atravessar o forte. O jogador
    > monta uma **sequência de comandos** (andar, virar, pegar chave).

-   **Minijogo:** ordenar numa linha do tempo 4 eventos da fundação de
    > Natal.

-   **Habilidade:** EF05CO04 (sequência). Interdisciplinar: História.

-   **Reflexão:** \"O que muda se eu trocar a ordem dos comandos?\"

**Fase 2: Mossoró e a Escola da Abolição (Lógica booleana)**

-   **Contexto:** a abolição em Mossoró, em 1883, antes da Lei Áurea.

-   **Puzzle principal:** três cadeados com sentenças como \"A cidade
    > fica no RN **E** foi pioneira na abolição\". O jogador escolhe
    > verdadeiro ou falso e usa **NÃO, E, OU**.

-   **Minijogo:** quiz de verdadeiro ou falso sobre direitos e
    > cidadania.

-   **Habilidade:** EF05CO03. Interdisciplinar: História e cidadania.

**Fase 3: Macau e Guamaré, o sal e o vento (Algoritmos com repetição e
condição)**

-   **Contexto:** o RN é grande produtor de sal marinho e tem destaque
    > na energia eólica.

-   **Puzzle principal:** programar o carrinho que recolhe sal.
    > Blocos: **repita N vezes** e **se houver sal, então coletar**.

-   **Minijogo de matemática:** calcular sacas por viagem e fechar a
    > conta do carregamento (multiplicação e divisão).

-   **Habilidade:** EF05CO04 (repetição e condicional).
    > Interdisciplinar: Matemática e Geografia (economia).

**Fase 4: Seridó, Caicó e Currais Novos (Listas)**

-   **Contexto:** o sertão do Seridó, o artesanato (bordado) e a
    > tradição das festas religiosas.

-   **Puzzle principal:** organizar a **lista** de peças da feira:
    > inserir, remover, buscar um item. Exemplo: \"Coloque o bordado na
    > posição 3. Retire o item repetido.\"

-   **Minijogo:** memória visual com padrões de bordado (repetições e
    > simetria).

-   **Habilidade:** EF05CO01. Interdisciplinar: Arte e Matemática
    > (padrões).

**Fase 5: Pipa, Tibau do Sul e Parnamirim (Grafos e rotas)**

-   **Contexto:** litoral sul, Barreira do Inferno e a história da
    > aviação em Parnamirim.

-   **Puzzle principal:** o mapa do RN vira um **grafo**. Cidades são
    > vértices e estradas são arestas com distâncias. O jogador encontra
    > a rota mais curta e conta quantas arestas usou.

-   **Minijogo:** desenhar o grafo de uma região com régua e papel
    > (atividade desplugada).

-   **Habilidade:** EF05CO02 (nível Mestre: EF07CO04). Interdisciplinar:
    > Geografia e Matemática.

**Fase 6: Chefe final, Farol da Memória (Decomposição)**

-   **Desafio:** reacender o farol combinando todas as habilidades. O
    > problema grande (\"restaurar o mapa\") é quebrado em
    > partes: **sequência** (acender), **lógica** (senha), **lista** (peças)
    > e **grafo** (rota).

-   **Minijogo:** o jogador arrasta etapas para um **fluxograma** e
    > monta a solução.

-   **Habilidade:** EF15CO04.

-   **Fechamento:** o mapa restaurado exibe o trajeto do jogador como
    > grafo e um \"álbum\" com as histórias recuperadas.

**5. Mecânicas e experiência de jogo**

-   **Mapa do RN navegável:** o jogador escolhe a ordem das cidades e as
    > desbloqueia por progressão.

-   **Programação por blocos e setas:** sem digitar código. Reduz a
    > barreira para o 5º ano.

-   **Sistema de dicas em 3 níveis:** pista conceitual, pista visual e
    > solução comentada. Erro não tira ponto, apenas gera feedback.

-   **Álbum de histórias:** cada fase concluída libera um cartão
    > ilustrado sobre o local, que pode ser impresso.

-   **Modo desplugado:** cada fase tem uma versão em papel (cartas, mapa
    > impresso) para escolas sem computador.

-   **Acessibilidade:** textos curtos e leitura em voz alta, contraste
    > alto, navegação por teclado e sem limite de tempo.

-   **Colaboração:** modo em duplas, com um aluno \"piloto\" e outro
    > \"navegador\" que trocam de papel.

**6. Avaliação formativa (por fase)**

-   O aluno explica com as próprias palavras o que o algoritmo fez (oral
    > ou desenho).

-   Rubrica de 3 níveis: *reconhece*, *aplica com ajuda*, *aplica
    > sozinho*.

-   A tela de resultado mostra \"habilidades conquistadas\" em vez de
    > nota.

**7. Sugestão técnica (software livre)**

Ainda não decidido, apenas opções para discutir com a turma:

  -----------------------------------------------------------------------
  **Opção**              **Vantagem**          **Ponto de atenção**
  ---------------------- --------------------- --------------------------
  **Godot Engine** (MIT) Engine livre,         Exportação web exige
  com exportação HTML5   completa, roda no     hospedagem com
                         navegador             configuração adequada

  **JavaScript +         Leve e simples de     Mais código manual
  Phaser** (MIT)         hospedar (GitHub      
                         Pages)                

  **Blockly** (Apache    Biblioteca livre para Precisa ser integrada ao
  2.0) para os blocos    programação em blocos motor do jogo
  -----------------------------------------------------------------------

Licenças sugeridas para o REA: código em **GPL-3.0 ou MIT** e conteúdo
(textos, ilustrações) em **CC BY-SA 4.0**. Evite fotos e imagens sem
licença aberta. Prefira ilustrações originais ou do Wikimedia Commons.
