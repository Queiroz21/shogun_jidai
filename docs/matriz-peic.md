# Matriz P.E.I.C. para classificação de jutsus

Versão 1 · Referência do Shogun Jidai para propostas de Rank e revisão da staff.

Avalie cada técnica e variante em quatro pilares independentes, com **1 a 5 pontos inteiros** por pilar. Some P1, P2, P3 e P4. Enquadre a soma na tabela e aplique o maior piso comprovado. A Classificação PEIC - IA é uma recomendação privada da staff. O Rank na fonte registra a obra de origem. O Rank no Shogun Jidai é a decisão salva pela staff.

## Pontuação dos pilares

| Pontos | P1 · Pré-requisitos e complexidade | P2 · Escala e alcance | P3 · Impacto e letalidade | P4 · Custo e risco ao usuário |
|---|---|---|---|---|
| 1 | Técnica de academia, movimento básico ou execução simples sem transformação de natureza e sem controle fino. | Pessoal ou alcance de até 1 m. | Utilidade sem dano direto, como distração, mobilidade simples ou ocultação leve. | Consumo mínimo, com repetição ou manutenção contínua sem fadiga. |
| 2 | Uma natureza básica ou controle intermediário com uma sequência de selos. | Mais de 1 m até 5 m, normalmente um alvo próximo ou projétil individual. | Cortes superficiais, queimaduras pequenas, rastreamento ou cura básica. | Custo baixo de combate, com cansaço após dezenas de repetições. |
| 3 | Mudança de forma complexa, infusão elemental em arma ou combinação de selos com controle refinado. | Mais de 5 m até 20 m, cúpula, rajada média ou grupo reduzido. | Dano pesado, paralisia temporária, cegueira ou destruição de madeira ou pedra. | Gasto perceptível, pausa para recuperar ou restrição ao uso simultâneo de técnicas. |
| 4 | Hiden, barreira complexa, absorção de chakra ou ferramenta ou marionete especial. | Mais de 20 m até 50 m, quarteirões, estruturas grandes ou ondas massivas. | Risco crítico de morte, órgãos vitais, bloqueio de tenketsu, paralisia total ou destruição massiva. | Consumo massivo, exaustão, dor muscular intensa ou preparação longa. |
| 5 | Kekkei Genkai, Kekkei Tōta, Senjutsu, Dōjutsu, Ninjutsu Espaço-Tempo ou canalização direta de chakra de Bijuu. | Mais de 50 m, vila inteira, mudança regional de clima ou geografia ou vários campos de batalha. | Desintegração, corrosão celular, selamento permanente de alma ou Bijuu ou dano irreparável ao sistema de chakra. | Lesão permanente, vida encurtada, cegueira progressiva, mutilação ou morte inevitável do usuário. |

## Enquadramento da soma

| Soma | Rank | Categoria | Perfil recomendado |
|---|---|---|---|
| 4–6 | E | Academia / Básico | Estudantes da Academia |
| 7–9 | D | Iniciante | Genins recém-formados |
| 10–12 | C | Intermediário | Chūnins e Chūnins Especiais |
| 13–15 | B | Avançado | Chūnins veteranos e Jōnins |
| 16–18 | A | Elite | Jōnins de Elite, líderes de clã e ANBU |
| 19–20 | S | Supremo / Proibido | Kages, renegados de Rank S e lendas |

## Pisos mínimos

- **S** para Kekkei Tōta, poder de Rikudou ou morte inevitável do usuário.
- **A** para Ninjutsu Espaço-Tempo ou manipulação direta de mente ou almas.
- **B** para Kekkei Genkai elemental ou Hiden de clã. Um jutsu catalogado de treinamento infantil do clã tem piso **C**.

Em caso de vários gatilhos, vale o piso mais alto. A exceção de treino altera o piso e a soma ainda pode determinar um Rank maior. Confirme a categoria da própria técnica. Somar três elementos de uma ação cooperativa, por exemplo, não comprova Kekkei Tōta.

## Aplicação no catálogo

- Use a ficha e a descrição da variante no acervo como evidência. Registre os quatro pilares, motivo por pilar, soma, gatilhos e Rank resultante. Para alcance categórico, use curto = 2, médio = 3 e longo = 4 como leitura do porte registrado. Use área ou alvos quando a fonte descrever uma escala maior.
- Quando a evidência for parcial, indique o intervalo de pontos que ainda precisa de revisão. Use **1–5** quando a fonte não informar o pilar. Calcule os Ranks nas duas pontas e aplique o piso comprovado em ambas. Mostre um Rank único se as pontas coincidirem. Quando divergirem, mostre a faixa e o que falta confirmar.
- Use consumo e risco narrativos ou mecânicos independentes para P4. A tabela de custos calculada a partir do Rank entra depois da classificação. Um rótulo de Kinjutsu, sozinho, não determina lesão permanente ou morte.
- O trabalho em lote é uma triagem automatizada com a matriz. A staff pode corrigir evidência, variantes e pisos antes de gravar o Rank oficial da ficha.

Para reprocessar o catálogo atualizado, execute `python -B tools/classify-wiki-peic.py <ZIP de fontes> <JSON privado fora do repositório>`. Compare as contagens e revise amostras de cada estilo antes de rodar `node tools/publish-wiki-peic.cjs <JSON privado> <pasta firebase-tools>` com uma conta de manutenção do projeto. A publicação grava somente a coleção privada de recomendações.

## Exemplos de referência

| Técnica | P1 | P2 | P3 | P4 | Soma e Rank |
|---|---|---|---|---|---|
| Katon: Gōkakyū no Jutsu | 2 · uma natureza e selos | 3 · escala média, 5 a 15 m no exemplo | 3 · dano térmico pesado | 2 · custo padrão no exemplo | **10 → C** |
| Jinton: Genkai Hakuri no Jutsu · forma cúpula simples | 5 · Kekkei Tōta | 4 · alcance longo no exemplo | 5 · desintegração | 4 · consumo massivo | **18 → A na soma → S pelo piso** |
