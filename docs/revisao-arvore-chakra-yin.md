# Revisão profunda da árvore de Chakra Yin e Genjutsu

## Objetivo

Transformar Yin em uma especialização profunda, legível e com contrajogo. Um personagem pode aprender ilusões cedo, mas controle mental amplo, múltiplos meios de transmissão e maestria Yin devem exigir uma build dedicada. O patamar de mestre deve ficar aproximadamente entre os níveis 30 e 35, sem obrigar todo especialista a aprender todos os meios sensoriais.

## Estado atual

```text
Chakra Yin
├─ Controle de Energia Mental Básica
│  ├─ Controle de Chakra Parasitário
│  │  ├─ Genjutsu Gustativo → Língua da Besta
│  │  ├─ Genjutsu Olfativo → Perfume Demoníaco / Pólen Imperceptível
│  │  ├─ Genjutsu Sonoro → Melodia do Pesadelo
│  │  ├─ Genjutsu Visual → Visão do Pesadelo
│  │  └─ Interrogatório Parasitário → Navegação Mental
│  └─ Molde Yin Intermediário → Molde Yin Avançado
```

### Custos e falhas estruturais

- Controle de Energia Mental Básica 5 custa 5 pontos acumulados.
- Controle de Chakra Parasitário 5 custa 7 pontos acumulados.
- Molde Yin Intermediário 5 custa 6 pontos acumulados.
- Molde Yin Avançado 5 custa 11 pontos acumulados.
- Genjutsu Olfativo possui uma rota comprável, mas vários outros galhos estão travados.
- `controle_energia_parasitario` é exigido por várias Skills, mas esse ID não existe. O nó real é `controle_chakra_parasitario`.
- A referência ausente trava diretamente Genjutsu Gustativo, Sonoro, Visual e Interrogatório, afetando também seus descendentes.
- Genjutsu Gustativo, Língua da Besta e Pólen Imperceptível estão sem descrição funcional.

## Problemas de design

### 1. Controle quase absoluto cedo demais

O Molde Yin Avançado atual oferece alvos sem limite, redução global de custo e exigência de dobro de maestria para escapar com apenas 11 pontos acumulados. Pela regra de 2 pontos por avanço, isso cabe aproximadamente no nível 7.

### 2. Meio de transmissão e efeito estão misturados

Visual, som, odor e gosto deveriam explicar **como** o Chakra chega ao alvo. Alterar o mundo percebido, causar medo, paralisar, interrogar ou navegar memórias explica **o que** a técnica faz. Hoje cada meio também concede efeitos inteiros, conversão de outras técnicas e descontos globais.

### 3. Falta uma resolução comum

- O texto usa porcentagens do Poder Mental do atacante como limiar absoluto.
- Em alguns pontos o alvo pode usar Força física para escapar sem explicar a situação.
- Doujutsu e sensor aparecem como exceções narrativas, sem modificador definido.
- Não está claro quando ocorre o confronto inicial, quando o alvo percebe e quando pode tentar escapar novamente.

### 4. Reentrada automática elimina o sucesso defensivo

Genjutsu Olfativo 5 e Sonoro 5 fazem o alvo cair novamente imediatamente após escapar enquanto a fonte continuar. Isso transforma uma defesa bem-sucedida em resultado inútil.

### 5. Alcance, quantidade e custo não usam uma base comum

- Há alcance de 10, 15, 25, 30 e 50 metros em Skills diferentes.
- Custos por alvo variam entre 30%, 20% e 10%, sem informar se a porcentagem incide no custo-base, Chakra máximo ou manutenção.
- Molde Yin Avançado remove o limite de alvos, contrariando os custos adicionais dos meios sensoriais.

### 6. Ilusão e realidade não estão separadas

Molde Yin Intermediário e Avançado dizem que Yin afeta a realidade e machuca verdadeiramente. Yin pode produzir efeitos mentais, psicossomáticos ou servir de parte de uma técnica Yin–Yang, mas uma Skill genérica não deve converter automaticamente toda ilusão em dano físico real.

### 7. Leitura de memória precisa de limites

Navegação Mental pode localizar qualquer informação lembrada após uma condição ou quinze minutos. Faltam confronto, profundidade, confiabilidade, memórias fragmentadas, informação desconhecida e controle do narrador.

## Arquitetura recomendada

```text
Chakra Yin
├─ Fundamento Yin
│  └─ Molde Yin: Básico → Intermediário → Avançado → Mestre
├─ Inserção de Chakra Mental
│  ├─ Meio Visual
│  ├─ Meio Sonoro/Vibratório
│  ├─ Meio Olfativo
│  ├─ Meio Gustativo
│  └─ Meio por Contato, se houver Jutsu compatível
├─ Disciplinas
│  ├─ Ilusão Sensorial
│  ├─ Interferência Mental
│  ├─ Supressão/Contenção Mental
│  └─ Interrogatório e Memória
└─ Maestria Yin, convergência de uma disciplina e um meio
```

### Princípio de especialização

Um personagem não precisa aprender todos os meios sensoriais. Um especialista visual pode aprofundar ilusão visual; um músico pode aprofundar som; um interrogador pode investir em contato e memória. Versatilidade em vários meios custa pontos adicionais, mas não é requisito universal de maestria.

## Função de cada camada

| Camada | Função |
|---|---|
| Fundamento Yin | Acumular, moldar e sustentar energia mental. |
| Inserção | Colocar Chakra Yin na percepção ou mente do alvo. |
| Meio | Definir o gatilho sensorial, alcance, linha de efeito e contramedida. |
| Disciplina | Definir o efeito permitido: ilusão, interferência, contenção ou memória. |
| Jutsu | Definir custo, ação, duração, alvos, escape e consequência concreta. |
| Maestria | Permitir combinações avançadas sem apagar o contrajogo. |

## Regra-base recomendada para Genjutsu

Toda ficha de Genjutsu deve informar:

1. Rank e requisitos de Molde Yin;
2. meio de transmissão;
3. gatilho exato;
4. alcance e linha de efeito;
5. ação e selos;
6. custo inicial, por alvo e de manutenção;
7. atributo e modificador do confronto inicial;
8. quando o alvo percebe a ilusão;
9. janelas para tentativa de escape;
10. consequência da vitória, empate e derrota;
11. concentração e formas de interromper o conjurador;
12. imunidade temporária ou custo para reaplicar a mesma fonte;
13. interação com Kai, dor, aliado, Doujutsu e sensor;
14. o que é ilusório, mental, psicossomático ou dano verdadeiro.

### Confronto

A árvore deve usar a escala oficial de modificadores `0–19 = −4` até `500+ = +8`. Não criar percentuais paralelos de Poder Mental. A hipótese principal para revisão é:

- aplicação e sustentação: Poder Mental ou Controle do conjurador, conforme a ficha;
- percepção: Percepção, sensor ou Doujutsu compatível;
- ruptura interna: Poder Mental do alvo;
- ruptura por dor, movimento ou interferência: somente quando a ficha declarar essa saída;
- ajuda externa: aliado precisa reconhecer o efeito e executar a contramedida adequada.

Os atributos finais ainda precisam de aprovação. A Skill não deve dizer que um alvo escapa automaticamente por possuir uma fração do atributo do conjurador.

## Contrajogo recomendado

### Entrada

Perceber o gatilho não significa automaticamente resistir, mas pode permitir evitar olhar, bloquear odor, sair da área, impedir contato ou interromper a fonte antes da aplicação.

### Percepção da ilusão

Uma ilusão perfeita pode esconder sua natureza, mas não deve retirar para sempre as janelas de descoberta. Contradição sensorial, conhecimento, aliado, sensor e comportamento impossível podem abrir nova verificação.

### Escape

Cada Jutsu informa quando o alvo tenta escapar: entrada, fim do turno, após sofrer interferência, ao receber ajuda ou ao identificar uma contradição. Não há tentativa infinita sem custo nem aprisionamento eterno sem janela.

### Reaplicação

Depois de escapar de uma fonte mantida, o alvo deve receber proteção temporária contra a reaplicação automática da mesma instância. O conjurador precisa pagar nova ativação, mudar o gatilho ou esperar o intervalo da técnica.

## Revisão dos meios

### Visual

- Exige que o alvo veja o foco indicado pela técnica.
- Olhar para olhos, dedo, arma ou objeto são focos diferentes, não uma conversão gratuita de qualquer Genjutsu.
- Um atributo alto não pode obrigar automaticamente o alvo a olhar.
- Aplicar sem reciprocidade visual deve ser efeito de Jutsu avançado, não passiva universal.
- Distâncias de 30 e 50 metros precisam respeitar visibilidade, cobertura e ficha da técnica.

### Sonoro e vibratório

- Som audível e vibração transmitida pelo meio devem ser propriedades diferentes.
- Surdez protege contra o gatilho auditivo, mas não necessariamente contra vibração por contato; a ficha define.
- Instrumento pode substituir selos somente em Jutsus preparados para acordes, não em qualquer Genjutsu.
- Bloqueio de som, distância, meio de propagação e interrupção da música precisam importar.

### Olfativo

- O alvo precisa respirar ou receber a substância pelo meio descrito.
- Vento, máscara, filtro, ambiente fechado e dispersão precisam alterar alcance e persistência.
- Ser imperceptível a olho nu não elimina detecção por cheiro ou sensor.
- Não deve converter qualquer Genjutsu visual em olfativo; somente técnicas compatíveis.

### Gustativo

- Precisa de ingestão ou contato oral definido.
- Deve ter entrada mais difícil e, em troca, persistência ou discrição maior.
- Comida, veneno, antídoto e detecção de Chakra precisam ter interações claras.
- Genjutsu Gustativo e Língua da Besta precisam ser escritos do zero.

### Contato e interrogatório

- Exige contato constante, alvo contido ou cooperação, conforme a técnica.
- Ler memória não cria informação que o alvo não possui.
- Memórias podem estar incompletas, alteradas, reprimidas ou equivocadas.
- O narrador controla o que existe na memória e descreve o resultado; a Skill não obriga outro jogador a inventar segredos retroativos.
- Navegação profunda deve exigir confronto renovado por camada ou objetivo, não acesso total automático por quinze minutos.

## Molde Yin recomendado

### Controle Mental Básico

Manter como introdução, mas retirar a resistência genérica a toda ilusão do estágio 5 ou convertê-la em uma regra mensurável de reconhecimento. Não misturar ataque, defesa e forma no mesmo estágio sem custo.

### Molde Yin Intermediário

- liberar formas ilusórias compostas e sustentação compatível;
- não conceder dano real genérico;
- alcance e alvos seguem a ficha do Jutsu;
- a Skill pode autorizar uma categoria de forma, não substituir custo e alcance.

### Molde Yin Avançado

- permitir camadas sensoriais e combinação de uma disciplina com um meio compatível;
- não remover limite de alvos;
- não exigir dobro da maestria para escapar;
- descontos de Chakra, quando existirem, devem ter teto e não acumular com outro desconto.

### Mestre do Molde Yin, novo capstone

Criar cinco estágios próprios entre os níveis 30 e 35, convergindo uma disciplina e um meio de transmissão escolhidos. Esse capstone não concede todos os meios e não transforma toda ilusão em realidade.

## Meta de custo

| Bloco | Meta de pontos |
|---|---:|
| Fundamentos e Molde Yin | 20 |
| Inserção de Chakra Mental | 5–10 |
| Um meio sensorial especializado | 10–15 |
| Uma disciplina especializada | 10–15 |
| Maestria Yin | 5 |
| Total com compartilhamentos | 50–65 |

O total coloca uma especialização profunda aproximadamente entre os níveis 26 e 34. Os bloqueios de Maestria devem iniciar no nível 30 e terminar no 35, como na proposta elemental.

### Bloqueios sugeridos

```text
Maestria Yin 1 → personagem nível 30
Maestria Yin 2 → personagem nível 31
Maestria Yin 3 → personagem nível 32
Maestria Yin 4 → personagem nível 33
Maestria Yin 5 → personagem nível 35
```

## Relação com Rank de Jutsu

Rank continua vindo da progressão geral de Moldar Chakra. Um Genjutsu exige simultaneamente:

- permissão para aprender o Rank;
- estágio de Molde Yin indicado;
- meio de transmissão indicado;
- disciplina indicada;
- requisitos particulares da ficha.

Isso impede que cinco pontos em um meio sensorial liberem todo Genjutsu de Rank alto.

## Relação com Doujutsu e clãs

- Doujutsu não substitui automaticamente a árvore Yin; pode fornecer meio, modificador, detecção ou exceção claramente escrita.
- Genjutsu de Kekkei Genkai continua exclusivo e não pode ser convertido para cheiro, som ou objeto por Skill genérica.
- Clãs podem reduzir um requisito, liberar uma variante ou especializar um meio, mas não devem conceder uma árvore completa gratuitamente.
- Resistência de Doujutsu precisa indicar se auxilia percepção, confronto inicial ou ruptura; não usar imunidade genérica.

## Migração estrutural recomendada

1. Corrigir `controle_energia_parasitario` para `controle_chakra_parasitario` com alias temporário e migração de compras.
2. Preservar documentos antigos até confirmar fichas afetadas.
3. Criar descrições para Gustativo, Língua da Besta e Pólen Imperceptível.
4. Remover efeitos absolutos antes de reabrir compras.
5. Separar meios e disciplinas no grafo.
6. Reescrever requisitos usando IDs canônicos e links bidirecionais na Wiki.
7. Simular especialistas visual, sonoro, olfativo, gustativo e interrogador nos níveis 10, 25, 30, 35, 50 e 100.
8. Publicar somente depois de validar confronto, custo por alvo, duração e reaplicação.

## Decisões pendentes

- [ ] Aprovar a separação entre meio de transmissão e disciplina.
- [ ] Escolher os atributos dos confrontos de entrada, percepção e ruptura.
- [ ] Definir empate e novas tentativas de escape.
- [ ] Definir custo por alvo adicional e teto de alvos.
- [ ] Definir proteção após escapar da mesma fonte.
- [ ] Definir a fronteira entre dano mental, psicossomático e físico.
- [ ] Escrever Genjutsu Gustativo, Língua da Besta e Pólen Imperceptível.
- [ ] Reescrever Controle Parasitário sem percentuais absolutos de Poder Mental.
- [ ] Reescrever Molde Yin Intermediário e Avançado.
- [ ] Criar Mestre do Molde Yin e seus cinco estágios.
- [ ] Rever cada meio sensorial em lotes antes de publicar.
