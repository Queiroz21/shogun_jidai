# A definir · Controle de várias marionetes

Situação: **aprovado pelo Sr. Queiroz em 24/12**, com o texto da wiki dos clãs Chikamatsu e Shirogane em prévia (`data/clas-marionetes.json`). Ainda não publicado.

## O problema

- No beta, cada 100 de AGI dava 1 boneco. Dez bonecos pediriam 1.000 de AGI, e uma ficha nova de nível 100 tem 892 pontos somando os oito atributos.
- O [piloto de combate](../piloto-combate-marionetes.md) diz que "a Skill determina quantos corpos podem ficar ligados", mas nenhuma Skill da árvore define esse número (cópia da árvore de 22/12).

## Regra proposta

**Bonecos ligados = (AGI + CTR) ÷ 40, arredondado para baixo. Mínimo 1, máximo 10.**

É o mesmo que 1 boneco a cada 20 pontos na média entre AGI e CTR. AGI mantém a ideia do beta (velocidade dos dedos). CTR é o atributo que a Matriz de Confrontos já usa para a qualidade do controle.

- O mínimo de 1 vale só para quem já sabe usar marionetes (Kugutsujutsu). A regra não ensina a técnica a ninguém.
- Conta o atributo da ficha, sem bônus temporário.
- O personagem ainda precisa possuir os bonecos, estar no alcance dos fios e pagar o Chakra.

| Bonecos | AGI + CTR | Exemplo |
| ---: | ---: | --- |
| 1 | até 79 | 40 + 30 |
| 2 | 80 | 40 + 40 |
| 3 | 120 | 60 + 60 |
| 4 | 160 | 80 + 80 |
| 5 | 200 | 100 + 100 |
| 6 | 240 | 120 + 120 |
| 7 | 280 | 140 + 140 |
| 8 | 320 | 160 + 160 |
| 9 | 360 | 180 + 180 |
| 10 | 400 | 200 + 200 |

## Brancas e vermelhas

- 1 marionete branca ocupa o lugar de 1 boneco.
- 10 vermelhas ocupam o lugar de 1 boneco. Portanto, 10 brancas = 100 vermelhas = limite máximo.
- Pode misturar. Com 5 lugares: 3 brancas e 20 vermelhas.
- Cada grupo de 10 vermelhas age como **um corpo só**: um HP, um dano, um custo de ativação e de comando, iguais aos de um boneco do mesmo rank. A cada 10% do HP perdido, cai uma vermelha.
- Um grupo com menos de 10 vermelhas ainda ocupa 1 lugar.
- O kinjutsu do Sasori fica fora desta regra.

## Teste com a progressão das fichas

Atributos totais: 100 + 8 por nível, a regra vigente.

| Nível | Pontos totais | 25% em AGI + CTR | 35% | 45% (especialista) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 100 | 1 | 1 | 1 |
| 25 | 292 | 1 | 2 | 3 |
| 50 | 492 | 3 | 4 | 5 |
| 75 | 692 | 4 | 6 | 7 |
| 100 | 892 | 5 | 7 | 10 |

Fichas ativas de clãs marionetistas na cópia de 22/12:

| Ficha | AGI | CTR | Regra do beta | Proposta | Falta para o 2º boneco |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chikamatsu nível 5 | 60 | 10 | 0 | 1 | 10 pontos |
| Shirogane nível 5 | 10 | 40 | 0 | 1 | 30 pontos |

Caso extremo: quem puser todos os pontos em AGI e CTR chega a 10 bonecos no nível 39, mas fica com 0 de HP, Chakra e Vigor. Não consegue ligá-los.

## O Chakra como segundo freio

Custos de ativação do piloto para Chikamatsu e Shirogane, com o conjunto pronto:

| Rank dos bonecos | 1 boneco | 5 bonecos | 10 bonecos |
| --- | ---: | ---: | ---: |
| E ou D | 5 | 25 | 50 |
| C | 10 | 50 | 100 |
| B | 15 | 75 | 150 |
| A | 25 | 125 | 250 |
| S | 40 | 200 | 400 |

Uma ficha equilibrada de nível 100 tem 444 de Chakra: dez bonecos S levam quase tudo.

### Ranks misturados (proposta)

Cada boneco ocupa 1 lugar, seja qual for o rank, e paga a ativação do próprio rank. Some os custos. No comando, paga-se só o do boneco que agiu.

Exemplo: 1 S + 2 A + 3 B + 4 C = 40 + 50 + 45 + 40 = **175 de Chakra** para ligar os 10.

Um grupo de 10 vermelhas de ranks misturados usa a ficha do menor rank do grupo.

## Manutenção dos fios (pedido de 23/12, valores propostos)

A ativação é paga uma vez, ao ligar. A partir da rodada seguinte, cada boneco ligado cobra manutenção no começo do turno do operador, mesmo parado (1/5 da ativação).

| Rank | Ativar | Manter por rodada | Comando de ataque |
| --- | ---: | ---: | ---: |
| E ou D | 5 | 1 | 5 |
| C | 10 | 2 | 5 |
| B | 15 | 3 | 10 |
| A | 25 | 5 | 15 |
| S | 40 | 8 | 20 |

- Mover um boneco ligado não custa Chakra extra: já está na manutenção.
- Sem Chakra para todos, o operador escolhe quais soltar. Religar custa a ação e a ativação de novo.
- Dez bonecos S: 80 por rodada. O grupo 1 S + 2 A + 3 B + 4 C: 35 por rodada.

## Shirogane: dos fios ao espírito (proposta de 24/12)

Ponto de partida já definido pelo Sr. Queiroz: no começo o clã usa fios, como no filler em que Shimoni aprende Fios de Chakra com a Princesa da Aurora Prateada.

A fase vale **por boneco**. Só o boneco que recebeu um espírito pelo kinjutsu do clã muda de fase; os outros continuam nos fios.

| Fase | Quando | Como funciona |
| --- | --- | --- |
| 1. Fios | Desde o começo, com o jutsu Fios de Chakra | Igual aos outros marionetistas: ativação e manutenção por rodada. |
| 2. Elo | Nível 8 e Moldar Chakra Intermediário 1 (libera rank C). Pede cena de selagem do espírito. | Ainda usa fio e paga manutenção. Se cortarem o fio, religar paga a ativação, mas não gasta ação. |
| 3. Desperto | Nível 15 e Moldar Chakra Avançado 1 (libera rank B). Pede cena do despertar. | **Os fios param.** A ativação vale 3 rodadas e depois é paga de novo. Sem manutenção. |
| 4. Vínculo mental | Nível 30 (pedido do Sr. Queiroz). | O boneco desperto obedece por pensamento, sem ordem falada. |

Na fase 3 o dono precisa dar a ordem em voz alta, como um Inuzuka com o cão. Falar não gasta ação extra.

Os níveis 8 e 15 são os que a árvore já usa para liberar jutsus rank C e B.

Na fase 3:

- Ninguém corta o fio, porque ele não existe. O boneco só precisa estar à vista do dono.
- Com as mãos livres, um jutsu próprio gasta **2 das 3 ações**, e sobra 1 para um boneco.
- O boneco continua obedecendo ao dono: não ganha ação própria e conta no limite de (AGI + CTR) ÷ 40.
- Fraquezas: selamento pode calar o espírito, e o boneco para se o dono cair.
- Módulos (Garras, Explosiva, Fortificada, Barreira) seguem o custo da passiva.

### Chakra, rodada a rodada

Três bonecos rank C atacando sempre, ficha especialista de nível 30 com 120 de Chakra:

| Rodada | Com fios | Desperto |
| ---: | --- | --- |
| 1 | ativa 30, ataca 15 → 75 | ativa 30, ataca 15 → 75 |
| 2 | mantém 6, ataca 15 → 54 | ataca 15 → 60 |
| 3 | mantém 6, ataca 15 → 33 | ataca 15 → 45 |
| 4 | mantém 6, ataca 15 → 12 | reativa 30, ataca 15 → 0 |

### Teste do Shirogane

Entre 6.000 e 10.000 duelos por caso, ficha com 45% em AGI + CTR, contra um ninja equilibrado do mesmo nível. Chance de vitória:

| Situação | D | C | B | A | S |
| --- | ---: | ---: | ---: | ---: | ---: |
| Com fios, 3 bonecos atacam | 57% | 56% | 55% | 44% | 60% |
| Com fios, inimigo gasta 3 turnos cortando | 62% | 49% | 56% | 46% | 63% |
| Desperto, 3 bonecos atacam | 57% | 52% | 55% | 42% | 59% |
| Desperto, jutsu próprio + 1 boneco | 63% | 50% | 51% | 43% | 60% |
| Desperto com ativação de 5 rodadas | 60% | 62% | 56% | 44% | 58% |

Leitura: largar os fios não deixa o clã mais forte em números; muda o jeito de lutar. Três rodadas é a duração recomendada. Cortar fios custa o turno do inimigo, por isso só pesou no rank C.

Limites: sem mapa nem alcance, e sem os módulos do clã. A coluna D equivale ao nível 15.

## Ações: 3 por rodada (ideia aceita em 23/12)

- O operador tem **3 ações por rodada**, divididas entre ele e os bonecos.
- Mover é uma ação. Atacar é outra.
- A mesma peça, boneco ou pessoa, se move **no máximo uma vez** e ataca **no máximo uma vez** por rodada. Mover e atacar com o mesmo boneco gasta 2 das 3 ações.
- Cada boneco que ataca causa o dano cheio e paga o próprio comando.
- Proposta: com fios, um jutsu próprio do operador gasta as 3 ações, porque as mãos estão ocupadas. Módulo de boneco não conta como jutsu próprio.
- A resposta defensiva continua uma só, para o grupo inteiro.

### Teste

4.000 duelos simulados por caso, contra um ninja equilibrado do mesmo nível que usa um jutsu por rodada. Chance de vitória do marionetista, com manutenção de 1/5:

| Marionetista | D | C | B | A | S |
| --- | ---: | ---: | ---: | ---: | ---: |
| 45% em AGI + CTR, 1 ataque | 46% | 27% | 47% | 36% | 59% |
| 45% em AGI + CTR, 3 ataques | 58% | 57% | 56% | 44% | 60% |
| Equilibrado, 3 ataques | 52% | 51% | 80% | 67% | 59% |
| Equilibrado, jutsu + 2 bonecos | 73% | 82% | 74% | 65% | 50% |

Limites do teste: não usa mapa nem alcance, os bonecos já começam posicionados e o adversário ataca só o operador. Em D, o equilibrado tem só 1 boneco.

Leitura: 3 ataques deixam o especialista perto do justo. Jutsu próprio somado a 2 bonecos passa do ponto nos ranks baixos. O ponto a vigiar é o equilibrado no rank B (80%).

## Como saber onde está cada um

1. O mapa da luta tem colunas com letras e linhas com números (casa D5).
2. Cada peça tem nome fixo até o fim: **V** é o operador, **B1, B2, B3...** são os bonecos. O número de um boneco destruído não é reutilizado.
3. No turno, escreva as 3 ações com origem e destino. **Quem não foi citado não se moveu.**
4. No fim, cole o quadro atualizado. Vale sempre o último quadro postado.
5. Distância = colunas + linhas de diferença. Serve para movimento, ataque e alcance do fio.

Modelo (bonecos rank C: movimento 3, ataque 1, controle 6):

```
AÇÕES
1. B1 move E5 → G4
2. B1 ataca inimigo em H4
3. V move D5 → C5

QUADRO
V  | C5 | HP 258
B1 | G4 | HP 70/70
B2 | F7 | HP 40/70
B3 | E6 | HP 70/70
Chakra: 128 - 6 (fios) - 5 (ataque) = 117
```

## Módulos do Shirogane

Garras passam a somar 15 ao ataque do boneco e custam o ataque + 16. Com os 25 fixos do piloto, a Sentinela A bateria menos com Garras (25) do que sem (35). Simulado com 3 bonecos despertos: D 60%, A 37%. Barreira: C 43%, A 40%, S 55%. Explosiva e Fortificada não foram simuladas.

## Falta decidir

1. Ok na prévia da wiki para publicar.
2. Ryuudoin: a página dele não foi atualizada.
3. Canalização Micro limita o alcance de técnicas com fios (2 a 10 casas). Definir como combina com a distância de cada boneco.
