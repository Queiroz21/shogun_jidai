# Shogun Jidai — Nova Ficha e Fundamentos de Combate

> **Status:** rascunho de design para consulta futura.  
> Este documento registra as ideias discutidas. Fórmulas e números ainda podem ser balanceados posteriormente.

---

## 1. Separação dos dois sistemas de atributos

O Shogun Jidai possui duas listas diferentes, que não devem ser confundidas.

### 1.1 Pontos da Árvore de Skills

São pontos de progressão usados para comprar/desbloquear Skills. Não representam diretamente a capacidade física ou mental do personagem.

Categorias atuais:

- **Físico**
- **Chakra**
- **Mental**
- **Construção**
- **Jinchūriki**

Base histórica registrada:

- Físico: **1**
- Chakra: **1**
- Mental: **0**
- Construção: **0**
- Jinchūriki: **0**

Esses pontos pertencem à árvore de progressão e são separados dos atributos da ficha.

### 1.2 Atributos do Personagem

Representam as capacidades reais do personagem e são utilizados em testes, confrontos e combate.

Proposta atual de **8 atributos-base**:

| Sigla | Atributo | Função principal |
|---|---|---|
| **FOR** | Força | Potência muscular, impacto, carga, agarrões e força física bruta. |
| **AGI** | Agilidade | Velocidade, reflexos, mobilidade, coordenação corporal e capacidade de reposicionamento. |
| **PER** | Percepção | Sentidos, atenção, rastreamento, leitura do ambiente, trajetória e identificação de ameaças. |
| **CON** | Constituição | Resistência física, integridade corporal, saúde e tolerância a ferimentos. |
| **INT** | Intelecto | Conhecimento, raciocínio, estratégia, memória, análise e compreensão. |
| **ESP** | Espírito | Força espiritual, vontade, estabilidade interior e energia espiritual. |
| **CTR** | Controle de Chakra | Precisão, eficiência, refinamento e domínio direto da manipulação de chakra. |
| **POT** | Potência | Capacidade de exteriorizar força ou energia em grande intensidade. Não representa a quantidade total de chakra. |

---

## 2. Atributos compostos / derivados

Atributos compostos devem ser formados diretamente por **atributos-base**. Evitar derivados de derivados.

### HP

**HP = FOR + CON**

Representa integridade e resistência física. Um personagem fisicamente resistente não precisa, por isso, possuir uma grande reserva de chakra.

### Técnica (TEC)

**TEC = PER + AGI**

Representa a qualidade prática da execução corporal: perceber, ajustar, coordenar e executar movimentos.

Pode ser relevante para Taijutsu, Bukijutsu, Shurikenjutsu, movimentação, interceptações e outras ações que dependam de precisão corporal.

### Chakra (CHA)

**CHA = ESP + INT**

Representa a reserva de chakra disponível ao personagem dentro da fórmula padrão do sistema.

- **ESP** fornece o eixo espiritual.
- **INT** participa da capacidade mental de organizar/mobilizar essa energia.

Características especiais podem quebrar essa fórmula. Clãs, linhagens, Jinchūriki, Bijū, Kekkei Genkai e outros efeitos podem fornecer bônus, multiplicadores ou reservas adicionais.

Personagens excepcionais da obra não precisam caber perfeitamente na fórmula comum. A fórmula representa o funcionamento normal do mundo, enquanto características especiais representam exceções.

### Vigor (VIG)

**VIG = ESP + CON**

Representa energia vital, resistência ao desgaste, esforço prolongado, exaustão e capacidade de continuar funcionando.

Isso cria um eixo importante em ESP:

- redução de **ESP** pode reduzir Chakra e Vigor;
- redução de **CON** pode reduzir HP e Vigor sem necessariamente reduzir Chakra;
- redução de **INT** pode afetar Chakra sem afetar diretamente HP ou Vigor.

---

## 3. Distinção entre Chakra, Controle e Potência

Esses conceitos não devem ser tratados como sinônimos.

### Chakra

É a **reserva** disponível.

> Quanto combustível o personagem possui?

### Controle de Chakra (CTR)

É um **atributo-base individual**, não composto.

> Quão precisamente e eficientemente o personagem consegue manipular seu chakra?

Ter muito Chakra não implica possuir CTR elevado.

### Potência (POT)

Também é um **atributo-base individual**.

> Quanto poder o personagem consegue exteriorizar/aplicar em uma ação ou técnica?

POT **não aumenta a reserva de Chakra**.

Assim, personagens podem apresentar combinações diferentes:

- muito Chakra + pouco Controle;
- pouco Chakra + Controle excepcional;
- muito Chakra + pouca Potência;
- pouco Chakra + grande Potência;
- alta Técnica corporal + baixo Controle de Chakra.

---

# 4. Filosofia central do sistema de combate

O combate não deve funcionar apenas como:

> “Meu atributo é maior que o seu.”

A regra conceitual central é:

> **Uma ameaça gera um confronto, e o defensor escolhe uma resposta plausível para aquela ameaça.**

O jogador não é obrigado a responder um Jutsu com outro Jutsu.

Um Ninjutsu pode ser respondido por movimento físico, resistência, interrupção, outra técnica, barreira, neutralização ou outras soluções coerentes.

Da mesma maneira, um ataque físico pode ser respondido por Ninjutsu.

---

## 5. Três tipos gerais de confronto

### 5.1 Teste Simples

**Personagem × dificuldade do mundo.**

Exemplo:

> O personagem consegue saltar um precipício?

### 5.2 Teste Oposto

**Personagem × personagem.**

Exemplo:

> Um personagem tenta agarrar o outro enquanto o alvo tenta escapar.

Os lados não precisam obrigatoriamente usar o mesmo atributo.

### 5.3 Choque de Técnicas

**Técnica/Jutsu × Técnica/Jutsu.**

Exemplo:

> Katon contra Suiton.

Nesse confronto podem participar fatores como:

- POT;
- Rank da técnica;
- domínio/masterização;
- propriedades específicas;
- natureza elemental;
- alcance e área;
- concentração ou dispersão;
- condições do campo;
- vantagens e desvantagens naturais;
- efeitos especiais da Skill.

A fórmula definitiva ainda deve ser balanceada.

---

# 6. Execução, acerto e poder são coisas diferentes

Ao utilizar uma técnica, separar perguntas diferentes.

### 6.1 Execução

> O personagem consegue executar a técnica nas condições atuais?

Pode envolver:

- CTR;
- requisitos da Skill;
- domínio;
- condições físicas/mentais;
- ferimentos;
- interrupções;
- restrições específicas.

### 6.2 Acerto

> A técnica efetivamente alcança o alvo?

Pode envolver PER, AGI, TEC, características do Jutsu, distância e a resposta escolhida pelo defensor.

### 6.3 Potência

> Se a técnica atingir ou colidir com outra técnica, qual é sua força efetiva?

POT deve ter importância aqui, juntamente com Rank, domínio e propriedades da Skill.

### 6.4 Defesa

O defensor escolhe uma resposta compatível com a ameaça. Essa escolha determina quais atributos entram no confronto e qual é o possível resultado.

---

# 7. Respostas possíveis contra uma técnica

Exemplo: uma Grande Bola de Fogo é lançada contra o personagem.

O defensor não precisa lançar outro Jutsu.

## Esquiva

O personagem tenta sair da trajetória imediata.

Possíveis bases:

- **PER + AGI**;
- ou o derivado **TEC**, caso seja adotado diretamente nos testes.

PER permite perceber e acompanhar a ameaça; AGI permite executar a resposta corporal.

Uma esquiva bem-sucedida pode significar **zero dano**, dependendo da área e propriedades da técnica.

## Evasão / fuga da área

Diferente de uma esquiva pontual. O personagem tenta abandonar completamente a zona atingida.

Possíveis fatores:

- AGI;
- VIG;
- tamanho da área;
- distância disponível;
- terreno.

Uma técnica de área enorme pode tornar essa abordagem mais difícil ou impossível.

## Resistência física

O personagem aceita ou não consegue evitar o impacto e tenta suportá-lo.

Podem participar:

- CON;
- FOR;
- HP;
- características defensivas.

A resistência física não precisa produzir o mesmo resultado da esquiva.

**Esquiva bem-sucedida:** potencialmente 0 dano.  
**Resistência bem-sucedida:** normalmente mitigação/redução do dano.

Nem toda técnica pode ser simplesmente “tankada”. A própria Skill pode limitar ou proibir determinadas respostas.

## Choque de Jutsu

O defensor responde com outra técnica.

Exemplo:

> Katon × Suiton.

Aqui ocorre um **Choque de Técnicas**, e não simplesmente uma rolagem de esquiva.

## Interrupção

O defensor tenta impedir que a ameaça seja concluída.

Exemplo:

> Um especialista em Taijutsu avança contra o usuário de Katon antes que a técnica seja finalizada.

Nesse caso, o Taijutsuka não está tentando superar a potência do fogo. Está tentando superar a **execução/tempo do conjurador**.

Isso permite confrontos como:

- AGI/TEC do atacante físico × execução do conjurador;
- movimentação × tempo de preparação;
- ataque rápido × selos/concentração.

Se a interrupção funcionar, o Jutsu pode nem chegar a ser lançado.

## Neutralização / manipulação

Certas habilidades podem permitir respostas baseadas em CTR ou características específicas para interferir, absorver, dissipar ou redirecionar chakra.

Essa resposta depende da Skill. Não deve ser universal.

---

# 8. Nem toda resposta é válida contra toda ameaça

Uma regra essencial:

> **O jogador pode escolher sua abordagem, mas a abordagem precisa ser plausível e permitida pela natureza da ameaça.**

Exemplos:

- alta CON não significa poder suportar qualquer técnica;
- AGI não garante fuga de uma área gigantesca;
- CTR não permite neutralizar chakra sem possuir uma habilidade que torne isso possível;
- um ataque físico comum não necessariamente pode bloquear uma técnica elemental;
- determinadas Skills podem impedir esquiva, resistência ou outras respostas específicas.

Cada Skill pode informar quais categorias de resposta são válidas, limitadas ou impossíveis.

---

# 9. Físico × Jutsu e Jutsu × Físico

O sistema deve permitir confrontos cruzados.

## Físico contra Jutsu

Um personagem pode:

- esquivar fisicamente;
- fugir da área;
- interromper o conjurador;
- suportar parcialmente o impacto;
- utilizar uma Skill física capaz de interceptar a técnica;
- explorar terreno/cobertura.

## Jutsu contra físico

Contra um Taijutsuka, o usuário de Ninjutsu pode:

- esquivar;
- criar barreira;
- usar técnica de substituição;
- contra-atacar;
- controlar terreno;
- tentar interromper a aproximação.

Portanto:

> **O defensor não confronta necessariamente o atributo utilizado pelo atacante. Ele confronta a ameaça usando uma resposta plausível.**

---

# 10. Margem de vitória

Confrontos não devem ser exclusivamente binários.

A diferença entre os resultados pode determinar **quanto** uma técnica venceu a outra.

Exemplo conceitual, ainda não definitivo:

| Diferença | Possível interpretação |
|---:|---|
| **0** | Colisão perfeita / anulação mútua |
| **1–3** | Vitória mínima; quase toda a força é neutralizada |
| **4–6** | Vitória parcial; parte do efeito atravessa |
| **7–10** | Vitória clara |
| **11+** | Supressão completa da resposta adversária |

Exemplo:

Katon = 28  
Suiton = 26

O Katon vence por apenas 2. Isso não significa dano integral: a defesa neutralizou quase toda a técnica.

Já uma diferença extremamente alta pode representar uma técnica simplesmente sobrepujando a outra.

Os intervalos numéricos devem ser balanceados depois.

---

# 11. Elementos e propriedades não devem ser apenas bônus numéricos

Vantagem elemental deve influenciar confrontos, mas não necessariamente decidir automaticamente o resultado.

Uma técnica inferior pode vencer outra em circunstâncias favoráveis, enquanto uma diferença absurda de poder pode superar uma vantagem elemental.

Também devem importar propriedades como:

- técnica concentrada × técnica dispersa;
- projétil × área;
- ataque × barreira especializada;
- alcance;
- velocidade;
- preparação;
- terreno;
- propriedades especiais.

Assim, Rank não será o único fator determinante.

---

# 12. Exemplo de confronto completo

Um personagem lança um Katon contra outro ninja.

O defensor pode decidir:

1. **Esquivar** — PER/AGI ou TEC contra a ameaça do Jutsu.
2. **Fugir da área** — AGI/VIG considerando área, distância e terreno.
3. **Resistir** — CON/FOR/HP, caso a técnica permita resistência física.
4. **Responder com Suiton** — inicia Choque de Técnicas.
5. **Avançar e interromper** — tenta superar a execução do conjurador antes da conclusão.
6. **Neutralizar chakra** — somente se possuir uma Skill que permita esse tipo de resposta.

Cada escolha pode produzir consequências diferentes, mesmo quando bem-sucedida.

---

# 13. Princípios a preservar

1. **Atributos da ficha e Pontos da Árvore são sistemas diferentes.**
2. **Atributos-base geram atributos compostos; compostos não devem gerar outros compostos.**
3. **Chakra, Controle de Chakra e Potência são conceitos diferentes.**
4. **Ter muito Chakra não significa controlar bem Chakra.**
5. **Ter muito Chakra não significa conseguir exteriorizar grande Potência.**
6. **O defensor escolhe como responder a uma ameaça, desde que a resposta seja plausível.**
7. **Um Jutsu não precisa ser respondido por outro Jutsu.**
8. **Físico e Jutsu devem poder se confrontar dentro do mesmo sistema.**
9. **Nem toda forma de defesa funciona contra toda Skill.**
10. **Margem de vitória deve importar, evitando resultados puramente binários.**
11. **Rank, elemento e POT importam, mas nenhum deles deve decidir sozinho todos os confrontos.**
12. **Clãs, linhagens, Bijū, Jinchūriki e características especiais podem quebrar a fórmula padrão.**
13. **Personagens excepcionais da obra não precisam ser usados como padrão matemático do sistema.**

---

## 14. Estrutura atual resumida

### Atributos-base

**FOR | AGI | PER | CON | INT | ESP | CTR | POT**

### Derivados propostos

- **HP = FOR + CON**
- **TEC = PER + AGI**
- **CHA = ESP + INT**
- **VIG = ESP + CON**

### Conceitos independentes importantes

- **CTR:** eficiência e precisão na manipulação de chakra.
- **POT:** intensidade/poder exteriorizado.
- **CHA:** reserva disponível.
- **TEC:** qualidade de execução corporal/técnica.

---

## 15. Pontos ainda em aberto

Ainda precisam ser definidos/balanceados:

- escala numérica dos 8 atributos;
- quantidade inicial de pontos;
- teto individual e/ou total;
- progressão dos atributos por nível;
- fórmula numérica final de HP, Chakra, Vigor e Técnica (soma direta, modificadores, multiplicadores etc.);
- fórmula de Ameaça de Jutsu;
- fórmula definitiva para Choque de Técnicas;
- influência exata de POT;
- influência exata de CTR na execução e custo;
- efeitos dos cinco níveis de domínio/masterização de Skills;
- modificadores de Rank;
- relações elementais;
- regras de área, velocidade, alcance e preparação;
- categorias universais de resposta;
- regras específicas de Clãs, Kekkei Genkai, Jinchūriki e outras exceções.

