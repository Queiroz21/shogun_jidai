# Shogun Jidai — Atributos, Modificadores e Confronto Base

> Documento de referência para fixar a estrutura atual dos atributos do personagem, atributos compostos, escala de modificadores e lógica inicial de confrontos.
>
> **FONTE OFICIAL E CANÔNICA:** para qualquer Skill, Jutsu, confronto, simulação ou implementação, use exclusivamente a escala deste documento: **0–19 = −4** até **500+ = +8**. Escalas diferentes registradas em documentos antigos de proposta ou debate estão desconsideradas.

## 1. Duas progressões diferentes

O Shogun Jidai possui duas listas distintas e elas não devem ser confundidas:

### Pontos da Árvore de Skills
São pontos utilizados para comprar, liberar e desenvolver Skills na árvore.

- Físico
- Chakra
- Mental
- Construção
- Jinchūriki

Esses pontos representam **investimento na árvore**, não a capacidade bruta do personagem.

### Atributos do Personagem
São os valores utilizados para representar capacidades individuais e participar de testes e confrontos.

A ficha atual começa com **100 pontos no nível 1** e recebe **8 pontos de atributo por avanço**. Total no nível N: `100 + 8 × (N − 1)`.

- Nível 10: 172 pontos totais
- Nível 25: 292 pontos totais
- Nível 50: 492 pontos totais
- Nível 100: 892 pontos totais

No nível 100, uma distribuição quase equilibrada seria 112 pontos em quatro atributos e 111 nos outros quatro.

---

## 2. Os 8 atributos-base

| Sigla | Atributo | Função geral |
|---|---|---|
| FOR | Força | Força muscular, impacto, carga, agarrões e capacidade física bruta. |
| AGI | Agilidade | Velocidade, coordenação corporal, reflexos, esquiva e movimentação. |
| PER | Percepção | Sentidos, atenção, rastreamento, leitura de movimentos e do ambiente. |
| CON | Constituição | Resistência corporal, saúde, integridade física e tolerância ao desgaste. |
| INT | Intelecto | Conhecimento, raciocínio, análise, estratégia e compreensão. |
| ESP | Espírito | Vontade, estabilidade espiritual, energia interior e força mental/espiritual. |
| CTR | Controle de Chakra | Precisão, refinamento e eficiência na manipulação do chakra. É um atributo individual. |
| POT | Potência | Capacidade de exteriorizar poder e intensidade. Não representa quantidade de chakra. |

### Distinções importantes

- **Chakra não é Potência.** Ter muito chakra não significa conseguir exteriorizar grandes quantidades de uma vez.
- **Chakra não é Controle.** Ter uma reserva enorme não significa manipulá-la com precisão.
- **CTR permanece atributo-base individual**, e não atributo composto.
- **POT permanece atributo-base individual** e não participa da geração da reserva de Chakra.

---

## 3. Atributos compostos

Nenhum atributo composto pode ser usado para formar outro atributo composto. Todos são derivados diretamente dos oito atributos-base.

### Capacidade-base de carga

**Carga normal (kg) = 50% do peso corporal (kg) + 1 kg por cada 2 pontos completos de FOR.** Use a FOR da ficha, não o modificador. Com 70 kg e FOR 30, são 35 + 15 = **50 kg**.

Esse limite se refere ao peso que o personagem pode transportar normalmente. Volume e acondicionamento ainda importam. Não aumenta dano, agarrão nem quanto se pode erguer com uma mão. Penalidades por sobrecarga serão tratadas separadamente.

### HP

**HP = 3 × (FOR + CON)**

Representa a integridade física e a capacidade do corpo de suportar dano.

### Técnica (TEC)

**TEC = PER + AGI**

Representa a qualidade da execução corporal/técnica: leitura, precisão, coordenação, movimentação e capacidade de realizar corretamente uma ação.

### Chakra (CHA)

**CHA = 2 × (ESP + INT)**

Representa a reserva de chakra utilizável pelo personagem.

A regra representa o funcionamento padrão do sistema. Clãs, linhagens, Jinchūriki, características especiais, transformações e personagens excepcionais podem quebrar ou modificar essa relação.

### Vigor (VIG)

**VIG = 2 × (ESP + CON)**

Representa energia vital, resistência ao esforço, capacidade de continuar lutando e tolerância à exaustão.

### Estrutura resumida

| Composto | Fórmula |
|---|---|
| HP | 3 × (FOR + CON) |
| TEC | PER + AGI |
| CHA | 2 × (ESP + INT) |
| VIG | 2 × (ESP + CON) |

ESP funciona como um eixo importante: alterações espirituais podem afetar tanto Chakra quanto Vigor. CON afeta HP e Vigor, enquanto INT afeta Chakra.

---

## 4. Escala de modificadores

Os pontos brutos de atributo não são comparados apenas de forma linear. Cada faixa gera um **modificador**, que representa o patamar daquele atributo e funciona como primeiro comparador em confrontos.

| Pontos no atributo | Modificador | Leitura aproximada |
|---:|---:|---|
| 0–19 | -4 | Severamente deficiente |
| 20–39 | -3 | Muito abaixo do padrão ninja |
| 40–59 | -2 | Abaixo do padrão ninja |
| 60–79 | -1 | Desenvolvimento inicial |
| 80–119 | 0 | Ninja funcional |
| 120–159 | +1 | Treinado |
| 160–199 | +2 | Experiente |
| 200–249 | +3 | Especialista |
| 250–299 | +4 | Elite |
| 300–349 | +5 | Mestre |
| 350–399 | +6 | Excepcional |
| 400–499 | +7 | Lendário |
| 500+ | +8 | Absurdo / sobrenatural |

### Filosofia da escala

A progressão deixa de ser linear depois dos patamares intermediários. Isso cria **retorno decrescente**: alcançar níveis extraordinários exige um investimento cada vez maior.

40 pontos é o primeiro patamar neutro e funcional. 100 pontos já representam um personagem treinado naquele atributo. 200 pontos representam uma especialização de elite. 300+ começa a representar capacidade excepcional, enquanto 400+ exige uma concentração extrema de pontos.

Um personagem de nível 100 possui 892 pontos totais. Portanto, investir 300 ou 400 pontos em um único atributo implica sacrificar significativamente outros campos.

---

## 5. Especialização e distribuição

Não é necessário que um personagem de nível 100 tenha 100 em todos os atributos.

**100 × 8 = 800** é apenas a distribuição perfeitamente equilibrada.

Distribuições como 200/200/200/200 ou 300/300/200 são possíveis em termos de orçamento, desde que os demais atributos recebam os valores correspondentes — inclusive podendo ficar extremamente baixos.

A especialização deve ser balanceada principalmente pelo **custo de oportunidade**, e não necessariamente por um teto rígido.

Se um personagem concentra centenas de pontos em POT, CTR ou outro atributo, ele deixa de investir em FOR, AGI, PER, CON, INT ou ESP. As consequências devem aparecer naturalmente nos confrontos, recursos compostos e situações narrativas.

A existência de atributos baixos é intencional: eles podem gerar modificadores negativos e criar fraquezas reais.

---

## 6. Atributos não substituem Skills

Os atributos representam a **fundação do personagem**. Skills representam o que ele efetivamente aprendeu, desenvolveu e domina.

Um personagem lendário não precisa necessariamente possuir +7 ou +8 em seus atributos principais. Personagens como grandes ninjas da obra podem possuir atributos excelentes e se tornarem extraordinários por meio de:

- Skills avançadas;
- domínio/masterização;
- técnicas exclusivas;
- características de clã;
- Kekkei Genkai;
- Jinchūriki;
- invocações;
- transformações;
- Senjutsu;
- experiência;
- equipamentos;
- condições narrativas especiais.

Atributos não devem tornar a árvore de Skills irrelevante.

---

## 7. Confronto base

O modificador funciona como **primeiro comparador** quando duas capacidades entram diretamente em conflito.

Exemplo:

- Personagem A: atributo relevante com modificador +1
- Personagem B: atributo relevante com modificador -2

Existe uma diferença inicial de 3 patamares em favor do Personagem A.

Se ambos possuem o mesmo modificador, por exemplo +1 contra +1, o atributo não resolve sozinho o confronto. O sistema passa a considerar a **Skill utilizada e suas propriedades**.

Podem entrar como desempate ou modificadores posteriores:

- Rank da Skill/Jutsu;
- nível de domínio/masterização;
- propriedades da Skill cadastrada no site;
- natureza elemental;
- vantagem ou desvantagem natural;
- alcance;
- área;
- concentração;
- características especiais;
- clã/linhagem;
- condições do ambiente;
- efeitos narrativos pertinentes.

---

## 8. Margem em colisões

A diferença de modificadores pode servir para interpretar narrativamente a colisão entre ataques, defesas e Jutsus.

A lógica ainda será balanceada posteriormente, mas a base é:

- **Empate:** atributos não determinam vencedor; Skill e propriedades decidem.
- **Pequena vantagem:** uma técnica pressiona a outra, sem necessariamente atravessá-la.
- **Vantagem moderada:** uma técnica começa a romper ou superar parcialmente a outra.
- **Grande vantagem:** a técnica vencedora atravessa a defesa/colisão de forma significativa.
- **Vantagem extrema:** possibilidade de engolir, suprimir ou anular completamente a técnica inferior.

A margem exata necessária para cada resultado ainda deve ser testada durante o balanceamento.

---

## 9. Físico contra Jutsu e respostas diferentes

Um personagem não é obrigado a responder um Jutsu com outro Jutsu.

A ameaça pode ser enfrentada de maneiras diferentes, desde que a resposta seja plausível para aquela Skill e situação.

Exemplos:

- esquivar utilizando mobilidade/agilidade;
- perceber a trajetória e reagir;
- fugir completamente da área;
- resistir fisicamente ao efeito;
- interceptar o conjurador antes da execução;
- responder com outro Jutsu;
- utilizar uma barreira;
- utilizar uma Skill física apropriada;
- neutralizar/manipular chakra quando a habilidade permitir.

Nem toda resposta é válida contra toda ameaça. As propriedades da Skill determinam quais tipos de defesa são possíveis.

### Princípio central

**O personagem não precisa confrontar o mesmo atributo utilizado pelo inimigo. Ele confronta a ameaça através de uma resposta plausível.**

Isso permite que um especialista físico vença um usuário de Ninjutsu sem necessariamente superar sua POT, por exemplo evitando a técnica, encurtando a distância ou interrompendo sua execução.

---

## 10. Tipos gerais de confronto

### Teste Simples
Personagem contra uma dificuldade do mundo.

### Teste Oposto
Personagem contra personagem, utilizando atributos/respostas compatíveis com a ação.

### Choque de Técnicas
Skill/Jutsu contra Skill/Jutsu. O modificador relevante estabelece o primeiro patamar de comparação e, em caso de proximidade ou empate, entram as propriedades das Skills.

---

## 11. Pontos ainda não fechados

Este documento fixa a estrutura atual, mas os seguintes pontos ainda precisam de balanceamento/testes:

- quais atributos são utilizados como comparadores para cada categoria de ação;
- tabela definitiva da margem de vitória em colisões;
- peso exato de Rank de Jutsu;
- peso dos 5 fragmentos/masterização;
- funcionamento matemático das vantagens elementais;
- regras de interrupção;
- regras de área e fuga;
- mitigação de dano versus esquiva completa;
- modificadores de clãs e características especiais;
- possíveis limites ou custos adicionais para valores extremamente altos;
- interação dos valores compostos com dano, consumo e recuperação.

