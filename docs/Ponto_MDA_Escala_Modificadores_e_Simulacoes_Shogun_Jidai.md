# Ponto MDA — Escala de Modificadores, Criação e Simulações Extremas

> [!CAUTION]
> **DOCUMENTO HISTÓRICO — ESCALA DESCONSIDERADA.** A escala `−5` a `+10` descrita neste arquivo não deve ser utilizada em Skills, Jutsus, confrontos, simulações ou código. A única escala oficial é a registrada em `docs/Atributos_modificadores_e_confronto_base.md`: **0–19 = −4** até **500+ = +8**. Este arquivo permanece somente como memória do debate que levou à decisão atual.

> **Projeto:** Shogun Jidai  
> **Status:** Arquivado / substituído pela regra oficial
> **Objetivo:** Consolidar a proposta atual para criação de personagem, progressão dos atributos, escala de modificadores e testar o comportamento do sistema através de fichas especializadas e extremas.

---

## 1. Premissa do sistema de atributos

Shogun Jidai trabalha com **8 atributos-base**. Estes atributos representam capacidades fundamentais do ninja e são os valores utilizados para definir seus patamares de confronto.

| Sigla | Atributo | Função geral |
|---|---|---|
| **FOR** | Força | Força muscular, impacto, levantamento, agarrões e imposição física. |
| **AGI** | Agilidade | Velocidade, reflexos, mobilidade, coordenação e reposicionamento. |
| **PER** | Percepção | Sentidos, atenção, leitura do campo, rastreamento e antecipação. |
| **CON** | Constituição | Resistência corporal, integridade física, tolerância a ferimentos, toxinas e desgaste. |
| **INT** | Intelecto | Conhecimento, raciocínio, estratégia, memória, análise e compreensão técnica. |
| **ESP** | Espírito | Vontade, força espiritual, estabilidade interna e componente espiritual do chakra. |
| **CTR** | Controle de Chakra | Precisão, eficiência e refinamento na manipulação de chakra. |
| **POT** | Potência | Quantidade de força/energia que o personagem consegue impor ou externalizar em uma ação. |

### Princípio importante

Os **pontos brutos** e os **modificadores** possuem funções diferentes.

- O valor bruto representa o investimento real do personagem naquela capacidade.
- O modificador representa o **patamar comparativo** daquele atributo em um confronto.
- Aumentar um atributo dentro de uma mesma faixa ainda aproxima o personagem do próximo patamar e pode ser utilizado por requisitos, Skills e efeitos específicos.
- O modificador impede que diferenças enormes de números brutos precisem ser utilizadas diretamente em todas as rolagens.

---

# 2. Criação de personagem

## Pontuação inicial proposta

Todo personagem inicia no **Nível 1 com 100 pontos de atributos** para distribuir entre os oito atributos-base.

A intenção é que 100 pontos já permitam uma identidade clara, mas obriguem o jogador a escolher entre equilíbrio e especialização.

### Progressão

A cada avanço de nível:

> **+8 pontos de atributos.**

Como o personagem começa no Nível 1 com 100 pontos, existem 99 avanços até o Nível 100.

```text
Pontos Totais = 100 + ((Nível - 1) × 8)
```

Consequentemente:

| Nível | Pontos totais |
|---:|---:|
| 1 | 100 |
| 10 | 172 |
| 25 | 292 |
| 50 | 492 |
| 75 | 692 |
| 100 | **892** |

Portanto, **892 pontos é o total natural de atributos de um personagem Lv.100**, antes de bônus provenientes de Clã, Kekkei Genkai, transformações, itens, estados especiais ou outras exceções.

---

# 3. Escala proposta de modificadores

Esta escala ainda deve ser submetida a testes e debate, mas as primeiras faixas negativas e a faixa neutra foram estabelecidas como referência desejada.

| Pontos no atributo | Modificador | Significado aproximado |
|---:|:---:|---|
| **0–5** | **−5** | Extremamente debilitado / praticamente incapaz naquele aspecto |
| **6–10** | **−4** | Deficiência severa |
| **11–20** | **−2** | Consideravelmente abaixo do padrão |
| **21–24** | **−1** | Limitado |
| **25–30** | **0** | Patamar neutro / referência funcional |
| **31–40** | **+1** | Competente |
| **41–60** | **+2** | Treinado |
| **61–80** | **+3** | Experiente |
| **81–110** | **+4** | Especialista |
| **111–150** | **+5** | Elite |
| **151–200** | **+6** | Mestre |
| **201–275** | **+7** | Excepcional |
| **276–375** | **+8** | Lendário |
| **376–499** | **+9** | Sobre-humano |
| **500+** | **+10** | Transcendental / anormal |

## Por que as faixas aumentam de tamanho?

Existe uma proposta de **retorno decrescente**.

É relativamente fácil deixar de ser ruim em algo. É progressivamente mais difícil transformar competência em maestria e maestria em uma capacidade lendária.

Por exemplo:

- subir de Mod. 0 para +1 exige relativamente poucos pontos;
- subir de +5 para +6 já exige investimento significativo;
- chegar a +8 ou +9 exige sacrificar uma parcela enorme de todos os pontos disponíveis na ficha;
- 500+ deve representar casos extremamente especializados ou alterados por capacidades extraordinárias.

Assim, os valores elevados permanecem significativos mesmo no Lv.100.

---

# 4. Atributos compostos

Os atributos compostos derivam **diretamente dos atributos-base**. Não devem existir cadeias em que um atributo composto seja utilizado para gerar outro atributo composto.

## HP

```text
HP = (FOR + CON) × 3
```

Representa a capacidade física total de continuar combatendo após receber ferimentos.

## Chakra

```text
CHA = (ESP + INT) × 2
```

Representa a reserva natural de chakra do personagem.

Reservas externas, como uma Bijū, não precisam alterar esta fórmula. Elas podem existir como reservas adicionais.

## Vigor

```text
VIG = (ESP + CON) × 2
```

Representa resistência prolongada, energia vital e capacidade de continuar realizando esforço físico e energético.

## Técnica

```text
TEC = PER + AGI
```

TEC é diferente dos três anteriores porque **não é um pool consumível**.

Ela representa capacidade técnica agregada, coordenação entre leitura e execução, podendo ser utilizada para requisitos, classificação técnica e situações específicas.

### Ponto ainda em discussão sobre TEC

Não está definido que TEC terá um modificador próprio.

Existe o risco de transformar PER + AGI em uma dupla recompensa caso:

1. PER possua seu modificador;
2. AGI possua seu modificador;
3. TEC some ambos;
4. TEC ainda gere um terceiro modificador.

Por isso, uma alternativa atualmente considerada é manter os **confrontos usando os atributos-base apropriados**, enquanto TEC funciona como capacidade agregada, requisito ou parâmetro de execução.

---

# 5. Função dos modificadores no confronto

O sistema não pretende comparar simplesmente:

```text
Atributo 180 > Atributo 150
```

O primeiro passo de um confronto é identificar **qual capacidade realmente está sendo disputada**.

Exemplos:

- precisão contra esquiva;
- força contra resistência;
- potência contra potência;
- controle de chakra contra resistência espiritual;
- percepção contra ocultação;
- inteligência contra complexidade de um selo.

Depois disso, utiliza-se o **patamar/modificador** correspondente.

Exemplo:

```text
POT 170 = Mod. +6
POT 100 = Mod. +4
```

Existe uma vantagem de **dois patamares** antes mesmo de analisar as propriedades particulares das técnicas.

Caso os modificadores empatem ou estejam próximos, a Skill ganha maior importância:

- Rank;
- elemento;
- propriedades;
- fragmentos/masterização;
- vantagens ambientais;
- características especiais;
- Kekkei Genkai;
- condições do personagem;
- efeitos específicos descritos na técnica.

O modificador, portanto, **não substitui a Skill**. Ele representa a capacidade fundamental do usuário que está utilizando aquela Skill.

---

# 6. Jutsus e dano fixo

Os Jutsus serão catalogados individualmente no sistema e possuirão **dano-base definido pela própria técnica**.

Exemplo conceitual:

```text
Katon: Gōkakyū no Jutsu
Rank: C
Dano-base: 60
Custo de Chakra: 25
```

Os valores acima são apenas ilustrativos.

## POT não é dano automático

Um personagem com POT extremamente elevada **não multiplica automaticamente o dano-base de todos os seus Jutsus**.

POT representa principalmente a capacidade de **impor, pressionar ou sobrepujar força/energia em confrontos**.

O crescimento de dano pode vir das próprias Skills do site, por exemplo:

- especialização elemental;
- afinidade elemental;
- domínio de determinado estilo;
- fragmentos/masterização da técnica;
- transformações;
- buffs específicos;
- propriedades de Clã;
- Senjutsu;
- outras Skills explicitamente destinadas a aumentar dano.

Isso separa dois conceitos:

> **Dano:** quanto a técnica causa quando efetivamente atinge o alvo.

> **POT:** quanto poder o personagem consegue impor durante um confronto.

---

# 7. Simulação A — Especialista em Taijutsu

## Hipótese

Personagem **Lv.50**, com 492 pontos totais.

O objetivo é criar um especialista físico muito forte, mas ainda funcional em outras áreas.

| Atributo | Pontos | Mod. |
|---|---:|:---:|
| FOR | 90 | +4 |
| AGI | 120 | +5 |
| PER | 80 | +3 |
| CON | 80 | +3 |
| INT | 30 | 0 |
| ESP | 30 | 0 |
| CTR | 32 | +1 |
| POT | 30 | 0 |
| **TOTAL** | **492** | — |

### Compostos

```text
HP = (90 + 80) × 3
HP = 510

CHA = (30 + 30) × 2
CHA = 120

VIG = (30 + 80) × 2
VIG = 220

TEC = 80 + 120
TEC = 200
```

### Leitura da ficha

Este personagem é extremamente rápido para o seu estágio, possui ótima força e boa resistência física.

Sua AGI já alcançou **+5**, enquanto FOR está em +4.

Entretanto, sua capacidade espiritual, intelectual e energética permanece muito mais comum. Ele possui Chakra limitado e pouco Controle de Chakra comparado a especialistas em Ninjutsu.

É um ninja claramente construído para **Taijutsu, mobilidade, perseguição, pressão corporal e combate aproximado**.

---

# 8. Simulação B — Superespecialista em Taijutsu

## Hipótese extrema

Personagem **Lv.100**, com 892 pontos.

O jogador deliberadamente sacrifica versatilidade para criar um monstro de combate corporal.

| Atributo | Pontos | Mod. |
|---|---:|:---:|
| FOR | 180 | +6 |
| AGI | 250 | +7 |
| PER | 130 | +5 |
| CON | 150 | +5 |
| INT | 25 | 0 |
| ESP | 25 | 0 |
| CTR | 32 | +1 |
| POT | 100 | +4 |
| **TOTAL** | **892** | — |

### Compostos

```text
HP = (180 + 150) × 3
HP = 990

CHA = (25 + 25) × 2
CHA = 100

VIG = (25 + 150) × 2
VIG = 350

TEC = 130 + 250
TEC = 380
```

### Leitura da ficha

Esse personagem alcança:

- **AGI +7 — Excepcional**;
- **FOR +6 — Mestre**;
- **PER +5 — Elite**;
- **CON +5 — Elite**.

Sua TEC chega a 380 devido à combinação entre percepção e agilidade.

Por outro lado, sua reserva natural de Chakra é somente 100 apesar de ser Lv.100. INT e ESP estão no patamar neutro, e CTR continua baixo.

Isso demonstra o custo da superespecialização: ele pode ser uma aberração em combate corporal sem automaticamente se tornar excelente em Ninjutsu, Genjutsu, Fūinjutsu ou manipulação sofisticada de Chakra.

---

# 9. Simulação C — Superespecialista em Jutsu/Ninjutsu

## Hipótese extrema

Personagem **Lv.100**, 892 pontos, construído para dominar Ninjutsu e confrontos energéticos.

| Atributo | Pontos | Mod. |
|---|---:|:---:|
| FOR | 25 | 0 |
| AGI | 60 | +2 |
| PER | 80 | +3 |
| CON | 45 | +2 |
| INT | 130 | +5 |
| ESP | 130 | +5 |
| CTR | 180 | +6 |
| POT | 242 | +7 |
| **TOTAL** | **892** | — |

### Compostos

```text
HP = (25 + 45) × 3
HP = 210

CHA = (130 + 130) × 2
CHA = 520

VIG = (130 + 45) × 2
VIG = 350

TEC = 80 + 60
TEC = 140
```

### Leitura da ficha

Esse ninja possui:

- **POT +7 — Excepcional**;
- **CTR +6 — Mestre**;
- **INT +5 — Elite**;
- **ESP +5 — Elite**;
- Chakra natural de **520**.

Ele é extremamente perigoso em colisões de Jutsu, manipulação de Chakra e técnicas complexas.

Mas possui apenas **210 HP** no Lv.100.

Se um especialista em Taijutsu conseguir atravessar suas defesas e transformar o combate em confronto corporal direto, existe uma vulnerabilidade real.

Isso é desejável: especialização deve produzir **poder e fraqueza simultaneamente**.

---

# 10. Comparação dos dois extremos Lv.100

| Característica | Super Taijutsu | Super Ninjutsu |
|---|---:|---:|
| HP | **990** | 210 |
| Chakra | 100 | **520** |
| Vigor | 350 | 350 |
| Técnica | **380** | 140 |
| Maior atributo | AGI 250 (+7) | POT 242 (+7) |
| Controle de Chakra | CTR 32 (+1) | **CTR 180 (+6)** |
| Força | **FOR 180 (+6)** | FOR 25 (0) |
| Intelecto | INT 25 (0) | **INT 130 (+5)** |

Esta comparação mostra uma característica importante da proposta:

> Dois personagens do mesmo nível podem possuir níveis de poder completamente diferentes dependendo da natureza do confronto.

O especialista em Taijutsu quer aproximar-se e transformar a batalha em uma disputa física.

O especialista em Ninjutsu quer controlar distância, utilizar seu arsenal, impor POT, administrar Chakra e impedir a aproximação.

Portanto, **nível não determina sozinho quem vence**.

A construção da ficha, as Skills disponíveis, o ambiente e as decisões tomadas durante a luta importam diretamente.

---

# 11. Teste de min-max extremo

Para verificar o limite do sistema, considere um Lv.100 colocando **500 pontos em POT**.

Restam apenas:

```text
892 - 500 = 392 pontos
```

para os outros sete atributos.

POT 500 alcançaria:

> **Modificador +10 — Transcendental / Anormal.**

Entretanto, o personagem sacrificaria mais de **56% de toda sua ficha** para alcançar esse único patamar.

Mesmo distribuindo os 392 restantes igualmente:

```text
392 ÷ 7 = 56 pontos por atributo
```

Os demais atributos ficariam aproximadamente em Mod. +2.

Isso significa que 500+ pode realmente representar uma especialização absurda sem necessariamente tornar o personagem universalmente poderoso.

Porém, este cenário precisa ser testado principalmente em combinação com Skills que aumentem POT ou permitam substituir outros atributos por POT.

---

# 12. Questões para debate com outro agente de IA

## MDA-01 — Escala de Modificadores

Considerando:

- 100 pontos no Lv.1;
- +8 pontos por avanço;
- 892 pontos naturais no Lv.100;
- 8 atributos-base;
- neutralidade em 25–30;
- modificadores entre −5 e +10;
- retorno decrescente nas faixas positivas;

**a escala proposta mantém especializações significativas sem permitir que personagens de nível alto dominem simultaneamente todos os atributos?**

Avaliar especificamente possíveis distribuições matematicamente ótimas/min-max.

---

## MDA-02 — Patamar neutro

**25–30 = Mod. 0 é adequado considerando que um personagem Lv.1 possui somente 100 pontos?**

Uma distribuição perfeitamente equilibrada no Lv.1 teria apenas 12,5 pontos por atributo, portanto vários modificadores negativos.

Isso é desejável caso Lv.1 represente alguém ainda muito incompleto, mas deve ser analisado em relação ao estágio narrativo em que os personagens começam a campanha.

---

## MDA-03 — Técnica

TEC = PER + AGI não é consumível.

Deve:

1. possuir uma escala própria de modificadores;
2. funcionar somente como requisito/capacidade agregada;
3. participar de alguns confrontos sem gerar modificador próprio;
4. ser reformulada para evitar que AGI e PER sejam excessivamente valorizadas?

Avaliar especialmente o risco de **double dipping** entre PER, AGI e TEC.

---

## MDA-04 — POT versus dano-base

Os Jutsus possuem dano fixo catalogado, enquanto Skills, afinidades, elementos e masterização podem aumentar esse dano.

POT deve continuar predominantemente como **atributo de imposição/confronto**, sem aumentar diretamente todo dano causado?

Avaliar se isso mantém POT relevante o suficiente sem transformá-la no atributo obrigatório de qualquer usuário de Jutsu.

---

## MDA-05 — Diferença entre modificadores

Ainda é necessário definir o significado prático de uma diferença de patamar.

Exemplo:

```text
+4 × +4 = equilíbrio
+5 × +4 = vantagem leve
+6 × +4 = vantagem clara
+7 × +4 = domínio
+8 × +4 = supressão?
```

É necessário definir **até que diferença uma rolagem, Skill ou vantagem tática consegue reverter o confronto**.

Um Genin não deveria superar frontalmente uma diferença absurda apenas por tirar um valor máximo no dado.

---

## MDA-06 — Limites de criação

Ainda não foi definitivamente estabelecido:

- valor mínimo de um atributo na criação;
- valor máximo de um atributo na criação;
- se 0 é permitido naturalmente;
- se existem limites por nível;
- se Clãs podem ultrapassar limites;
- se transformações contam para o limite;
- se pontos podem ser redistribuídos posteriormente.

Esses limites precisam ser definidos antes do primeiro teste real de criação de personagem.

---

# 13. Fundamentos que este documento assume

Este ponto de debate trabalha com as seguintes decisões/propostas atuais:

1. Existem **8 atributos-base**: FOR, AGI, PER, CON, INT, ESP, CTR e POT.
2. Criação atualmente proposta com **100 pontos no Lv.1**.
3. Progressão de **+8 pontos por avanço de nível**.
4. Lv.100 possui **892 pontos naturais**.
5. Os modificadores representam **patamares de capacidade**, não substituem os valores brutos.
6. HP, Chakra e Vigor são pools derivados.
7. TEC não é pool consumível.
8. Jutsus possuem **dano-base próprio catalogado**.
9. Skills podem aumentar dano, afinidade, eficiência, elemento, domínio e outras propriedades.
10. POT não aumenta automaticamente o dano de todos os Jutsus.
11. Clãs, Kekkei Genkai, Dōjutsu, Jinchūriki, Senjutsu e outras capacidades especiais podem modificar ou quebrar regras gerais quando explicitamente determinado.
12. O sistema de resolução final — dados, margens, dano recebido, defesa, Renkei e resultados de diferenças entre modificadores — **ainda será definido**.

---

# 14. Objetivo do debate

O objetivo deste documento não é considerar todos os números definitivamente encerrados.

Ele deve ser utilizado para tentar **quebrar o sistema antes de oficializá-lo**.

O agente responsável pela análise deve procurar especialmente:

- builds dominantes;
- atributos obrigatórios;
- atributos descartáveis;
- combinações que produzam double dipping;
- progressão excessivamente rápida;
- patamares que deixem de ter significado em níveis elevados;
- especializações sem desvantagem real;
- situações em que um único atributo resolva múltiplas categorias de combate;
- problemas provocados pelos atributos compostos;
- possíveis abusos de POT, CTR, PER e AGI;
- comportamento da escala nos níveis 1, 10, 25, 50, 75 e 100.

A intenção final é que **especialização tenha peso**, mas que nenhum atributo isoladamente determine o poder total de um ninja.
