# Revisão da árvore de Chakra e especializações elementais

## Próximo lote em validação

### Requisitos comuns de Domínio

Os cinco Domínios seguem a mesma régua proposta. A compra do estágio 1 exige personagem nível 25, afinidade 5 e duas especializações no estágio 2. Os estágios seguintes exigem o estágio anterior do Domínio e as duas especializações na sequência 3, 4, 5 e 5. Cada estágio custa 1 Perk. O nível 25 vale para o personagem. A afinidade, as especializações e o Domínio usam estágios de 1 a 5.

| Elemento | Duas especializações |
|---|---|
| Katon | Pressão Incandescente e Propagação Ígnea |
| Fuuton | Corte Aprimorado e Propagação Aérea |
| Raiton | Penetração Relâmpago e Propagação Elétrica |
| Doton | Criador de Muralhas e Modelagem Mineral |
| Suiton | Pressão Aquática e Líquido Pegajoso |


### Paridade de Katon e Suiton

A rota de Katon exige Centelha Interna 3 para Fluxo Térmico e Combustão Aprimorada, Fluxo Térmico 3 para Pressão Incandescente e Combustão Aprimorada 3 para Propagação Ígnea. A rota de Suiton exige Manipulação de Correntes 3 para Pressão Aquática e Alteração de Viscosidade 3 para Líquido Pegajoso.

A simulação de compra com o catálogo real conferiu 20 Perks para Domínio 1 e 30 para Domínio 5 em ambos os ramos. Nível 24, estágio insuficiente na afinidade ou especialização e estágio 2 nas novas portas mantiveram as respectivas compras bloqueadas. Lâmina Aquática permanece opcional para o Domínio.

### Pressão Aquática e Ondas Furiosas

**Decisão da revisão.** Nos Suiton compatíveis, Pressão Aquática pode acrescentar uma casa ao empurrão base, até duas casas no total. Declare a ampliação com o Jutsu e mantenha a posição durante todo o seu turno. Depois de um acerto pleno, vença **POT contra CON** para aplicar a casa adicional. Em empate ou derrota, aplique o efeito base da ficha. Um obstáculo para o empurrão sem dano extra. O bônus dos estágios só vale nessa disputa.

| Estágio | Bônus ao modificador de POT na disputa do empurrão adicional |
|---|---:|
| 1 | +0, libera a tentativa |
| 2 | +1 |
| 3 | +2 |
| 4 | +3 |
| 5 | +4 |

Com Pressão 2 e modificador de POT −2, use −1 contra o modificador de CON do alvo nessa disputa. Os pontos brutos de POT e o dano do jato seguem a ficha.

Use o menor nível entre a Skill e o teto da técnica. **Ondas Furiosas (Mizurappa) aceita Pressão até 3.** A forma base registrada é um jato reto contra um alvo, até 6 casas, com 35 HP de dano base, 25 CH, uma rodada completa de recarga e empurrão de até 1 casa livre. A ampliação sobe o empurrão total para até 2 casas. A forma base pode ser usada sem a Skill. A combinação com Lâmina Aquática exige as duas propriedades autorizadas na técnica.

#### Simulação de aproximação

Usei a distribuição de nível 20 do [Renji](progressao-renji-inuzuka.md), com AGI 60, CON 32, **216 HP** pela fórmula atual e 3 casas de movimento. O conjurador de teste tinha POT 80 e 126 CH, suficiente para cinco jatos a 25 CH. Usei **45 HP por acerto pleno** (35 + POT ÷ 8). O conjurador age primeiro, começa a quatro casas do Renji e lança o jato quando está em alcance. Depois do jato e do recuo, Renji gasta o movimento restante para se aproximar e pode socar a uma casa.

O teste dura até nove rodadas ou até o Renji cair. A Ficha 360° informa uma rodada completa de recarga, então os cinco disparos mais cedo saem nas rodadas 1, 3, 5, 7 e 9. O teste conta as janelas para golpear, com as defesas do conjurador e os efeitos desses golpes fora do recorte. Para medir o pior caso de deslocamento, os jatos acertam plenamente e vencem os confrontos de empurrão, salvo na linha com uma esquiva. Nas colunas de recuo livre, o conjurador tenta recuar todas as rodadas. Na coluna da decisão, ele fica parado no turno em que declara a ampliação e pode recuar na rodada de recarga.

| Cenário | Forma base, 1 casa | 2 casas com recuo livre | 3 casas com recuo livre | Decisão, até 2 casas com posição fixa |
|---|---:|---:|---:|---:|
| Corredor reto, conjurador parado | 7 janelas | 7 | 7 | 7 |
| Corredor reto, recuo de 1 casa | 7 janelas | 5 | 2 | 7 |
| Corredor reto, recuo de 2 casas | 3 janelas | 0 | 0 | 6 |
| Recuo de 1 casa, lutador com 4 casas de movimento | 7 janelas | 7 | 7 | 7 |
| Recuo de 1 casa, Renji esquiva do segundo jato e gasta 1 casa na resposta | 8 janelas, 36 HP ao fim | 7, 36 HP | 3, 36 HP | 8, 36 HP |

Cinco acertos de 45 HP bastam para derrubar o Renji. Com a recarga, três casas de empurrão e conjurador parado ainda permitem a aproximação na segunda rodada. O problema aparece quando o conjurador recua duas casas a cada turno. Nesse cenário, duas casas de empurrão com recuo livre zeram as janelas de ataque do Renji, contra três na forma base. Com posição fixa no turno da ampliação, Renji volta a alcançar o conjurador na terceira rodada. A escolha do usuário de Suiton passa a ser entre empurrar mais longe naquele acerto ou manter a mobilidade.

### Lâmina Aquática

Proposta para preencher o nó existente, com cinco estágios de 1 Perk e requisitos de Suiton 2 e Criação de Água 1. É uma propriedade aplicável a Jutsus Suiton que autorizem corte. A ficha do Jutsu define custo, UA, dano, alcance e alvos. A propriedade usa a ação do Jutsu.

1. Forma um fio cortante usando a água disponível para o Jutsu.
2. Mantém o fio estável durante um movimento normal permitido pela ficha.
3. Permite orientar o plano de corte na execução, dentro da geometria permitida.
4. Mantém o fio na mudança de trajetória prevista pela técnica.
5. Combina fio cortante e pressão quando a técnica autoriza as duas propriedades e o usuário possui Pressão Aquática 2. A ficha resolve os efeitos em um único ataque.

### Fuuton e Doton

Sensibilidade Aérea 3 abre Lâmina de Vento e Pressão dos Ventos. Fluxo Aéreo sai da rota de compra. Em combate, Sensibilidade lê a corrente em até uma casa conectada por estágio. Se houver turbulência hostil, use CTR. O jogador pode usar a leitura para escolher uma opção prevista no Jutsu que vai lançar. A leitura não concede um segundo ataque nem desloca o alvo. Pressão dos Ventos entra na resolução quando a ficha do Jutsu permitir empuxo.

Aperto Vampírico fica indisponível para compra e em revisão. O card exibe apenas esse estado, sem descrição de efeitos.

A seguir, revisar os cadastros de Raiton, Suiton, Centelha Interna, Pulso Elétrico e Conexão com o Solo, antes de testar as cinco rotas completas.

## Objetivo aprovado para a revisão

- Um personagem pode aprender e desenvolver um elemento antes, mas não deve alcançar o patamar de especialista completo cedo.
- O início do Domínio Elemental deve acontecer aproximadamente no nível 30.
- O último estágio do Domínio Elemental deve acontecer aproximadamente no nível 35.
- Cada avanço de personagem concede 2 pontos de Skill; o nível 1 começa com zero.
- Rank de Jutsu, controle geral de Chakra e especialização elemental precisam ser progressões relacionadas, mas diferentes.

## Diagnóstico do cadastro atual

### Custo dos Domínios atuais

| Elemento | Custo acumulado atual do Domínio 5 | Nível aproximado em que cabe |
|---|---:|---:|
| Raiton | 14 | 8 |
| Katon | 15 | 9 |
| Doton | 15 | 9 |
| Suiton | 17 | 10 |
| Fuuton | 21 | 12 |

Os custos não são equivalentes e todos permitem um Domínio muito cedo. A diferença não representa apenas identidade: alguns elementos possuem mais nós ou requisitos que outros.

### Problemas transversais

1. **Mestre do Molde está barato demais.** O cadastro atual permite chegar ao estágio que aprende Rank S com custo acumulado de apenas 8 pontos.
2. **Ranks aparecem em galhos elementais isolados.** Criador de Muralhas libera Rank A, enquanto outros elementos não possuem uma permissão equivalente.
3. **Os cinco elementos não seguem a mesma profundidade.** Suiton possui um galho curto e Domínio sem descrição; Fuuton possui caminho bem mais caro.
4. **Muitos textos não são resolvíveis.** Expressões como "aumenta drasticamente", "técnicas fracas", "mais impacto" e "domina o campo" não indicam custo, alcance, duração ou confronto.
5. **Bônus globais substituem as fichas dos Jutsus.** Algumas Skills prometem dano, alcance, área, perfuração e duração simultaneamente.
6. **Há efeitos excessivos ou sem custo.** Propagação Aérea 5 duplica todo Jutsu pelo mesmo Chakra; criação de água produz volumes sem uma regra comum; Raiton sugere críticos sem confronto definido.
7. **KKG não deve despertar por uma Skill elemental genérica.** A Skill pode ser requisito de uma Kekkei Genkai, mas não concedê-la automaticamente.
8. **Doton mistura maestria elemental e absorção de Chakra.** Aperto Vampírico deve ser uma especialização opcional, não uma etapa obrigatória para todo mestre de Terra.
9. **Suiton está incompleto.** Falta uma progressão de pressão/corte, regras para fonte de água e o texto integral de Domínio.

## Arquitetura recomendada

```text
Chakra
├─ Essência da Natureza
│  ├─ Canalização
│  ├─ Fluxo
│  ├─ Selos
│  └─ Molde de Chakra: Básico → Intermediário → Avançado → Mestre
└─ Chakra Elemental
   └─ Elemento inicial
      ├─ fundamento do elemento
      ├─ especialização A
      ├─ especialização B
      └─ Domínio Elemental 1–5
```

### Três progressões diferentes

| Progressão | Responde a qual pergunta? |
|---|---|
| Molde de Chakra | Quão complexa pode ser a forma do Jutsu? |
| Rank do Jutsu | Quão avançada é a técnica que pode ser aprendida? |
| Domínio Elemental | Quais propriedades daquele elemento o personagem sabe aplicar? |

Ter Domínio Katon 5 não deve permitir aprender automaticamente qualquer Rank S. Ter Mestre do Molde não deve dar Domínio de nenhum elemento.

## Progressão de Rank recomendada

| Patamar | Liberação sugerida |
|---|---|
| Rank E | criação da ficha ou Moldar Chakra Básico 1 |
| Rank D | Moldar Chakra Básico 3 e nível de personagem 3 |
| Rank C | Moldar Chakra Intermediário 1 e nível de personagem 8 |
| Rank B | Moldar Chakra Avançado 1 e nível de personagem 15 |
| Rank A | Mestre do Molde 1 e nível de personagem 25 |
| Rank S | Mestre do Molde 5 e nível de personagem 35 |

Os requisitos específicos do Jutsu continuam valendo. Rank indica permissão para aprender; não concede gratuitamente uma técnica.

## Meta de custo para um especialista elemental

| Bloco | Meta de pontos |
|---|---:|
| Molde completo | 20 |
| Fundamentos compartilhados de canalização/fluxo | 5–10 |
| Caminho específico do elemento | 30–35 |
| Total, descontando requisitos compartilhados | 55–65 |

Com 2 pontos por avanço, 55–65 pontos ocupam aproximadamente os níveis 29–34. Os bloqueios de nível do Domínio completam a chegada ao patamar final no nível 35.

### Bloqueios do Domínio Elemental

```text
Domínio 1 → personagem nível 30
Domínio 2 → personagem nível 31
Domínio 3 → personagem nível 32
Domínio 4 → personagem nível 33
Domínio 5 → personagem nível 35
```

O nível 34 pode ser usado para completar requisitos, comprar outra Skill ou preparar o quinto estágio; não é necessário entregar um estágio de Domínio em todos os níveis.

## Estrutura comum dos cinco elementos

Cada elemento deve possuir:

1. uma Skill inicial de afinidade;
2. um fundamento de geração ou manipulação;
3. uma especialização de potência/penetração;
4. uma especialização de propagação/campo;
5. uma convergência de Domínio com cinco estágios.

As duas especializações devem ser escolhas funcionais desde cedo. Domínio 1 exige ambas em estágio alto ou máximo, para representar conhecimento completo do elemento.

## Revisão por elemento

### Katon

**Identidade:** calor, combustão, pressão e propagação.

```text
Katon
└─ Centelha Interna
   └─ Fluxo Térmico
      └─ Combustão Aprimorada
         ├─ Pressão Incandescente
         └─ Propagação Ígnea
            └─ Domínio do Katon (exige as duas)
```

Melhorias necessárias:

- separar queimadura persistente, pressão e área em propriedades diferentes;
- declarar quantos turnos o fogo permanece e qual custo de manutenção;
- retirar "desperta KKG";
- definir como combustível, óleo e Fuuton alteram uma ficha compatível;
- Domínio não deve conceder bônus geral indefinido a todo Katon.

### Fuuton

**Identidade:** corte, pressão, empuxo, trajetória e turbulência.

```text
Fuuton
├─ Lâmina de Vento → Corte Aprimorado
└─ Fluxo Aéreo → Pressão dos Ventos → Propagação Aérea
   └─ Domínio do Fuuton (exige corte e fluxo)
```

Melhorias necessárias:

- substituir a duplicação gratuita de Jutsu em Propagação Aérea 5;
- diferenciar cortar, empurrar e mudar trajetória;
- declarar deslocamento e área em quadrados nas fichas compatíveis;
- transformar sinergia com Katon numa regra de Renkei, não num bônus passivo universal;
- exigir os dois sub-ramos antes de Domínio.

### Raiton

**Identidade:** velocidade de condução, interferência muscular, penetração e propagação por meios condutores.

```text
Raiton
└─ Pulso Elétrico
   └─ Condução Nervosa
      └─ Descarga Aprimorada
         ├─ Penetração Relâmpago
         └─ Propagação Elétrica
            └─ Domínio do Raiton (exige as duas)
```

Melhorias necessárias:

- paralisia e travamento precisam de confronto e duração;
- "facilita crítico" deve virar uma condição mensurável;
- terreno eletrificado precisa declarar área, duração, intervalo e interação com água;
- retirar "desperta KKG";
- separar velocidade narrativa de ação adicional: Raiton não concede turnos extras sem texto expresso.

### Doton

**Identidade:** massa, resistência, construção, terreno e reforço.

```text
Doton
└─ Conexão com o Solo
   ├─ Duro como Pedra → Criador de Muralhas
   └─ Enrijecer e Aprimorar
      └─ Domínio do Doton (exige construção e reforço)

Especialização opcional:
Enrijecer e Aprimorar → Absorção Mineral → Aperto Vampírico
```

Melhorias necessárias:

- remover Rank A de Criador de Muralhas; Rank pertence ao Molde;
- separar alcance, massa e resistência e fazer cada ficha declarar quais aceita;
- permanência de construções precisa de duração e regra fora de combate;
- absorção de Chakra não deve ser obrigatória para Domínio;
- dreno de seres vivos exige confronto, limite por turno e imunidades.

### Suiton

**Identidade:** fonte de água, volume, fluxo, pressão, corte e alteração de viscosidade.

```text
Suiton
└─ Criação de Água
   ├─ Manipulação de Correntes → Pressão Aquática (nova)
   └─ Alteração de Viscosidade → Líquido Pegajoso
      └─ Domínio do Suiton (exige os dois sub-ramos)
```

Melhorias necessárias:

- escrever integralmente Domínio do Suiton;
- adicionar o sub-ramo de pressão/corte para equilibrar a profundidade;
- definir volume criado, custo e diferença entre usar fonte existente ou criar água;
- imobilização por viscosidade exige confronto e formas de escapar;
- controle de corrente oceânica deve ser uma capacidade de navegação/cena, não poder de combate irrestrito;
- retirar "desperta KKG".

## Proposta para os cinco estágios de Domínio

Esta é uma moldura comum. Cada elemento deve traduzir a moldura para sua identidade.

| Estágio | Função comum |
|---:|---|
| 1 | Autoridade: melhora a resolução de confrontos contra o mesmo elemento, dentro da regra de modificadores que ainda será fechada. |
| 2 | Eficiência: libera uma opção elemental de menor desperdício, com custo definido na ficha do Jutsu. |
| 3 | Convergência: permite combinar, numa técnica compatível, as duas especializações daquele elemento. |
| 4 | Ambiente: permite usar uma propriedade presente no cenário sem transformar todo o mapa gratuitamente. |
| 5 | Assinatura: libera uma modificação suprema e limitada; não duplica Jutsu, não concede Rank e não desperta KKG. |

Ainda precisam ser definidos os números específicos de cada elemento, o custo das modificações e o confronto elemental.

## Essência da Natureza e fundamentos de Chakra

### Manter

- Canalização Micro possui alcance claro de 2 a 10 metros.
- Canalização Fluida revisada separa redirecionamento, movimento e duração.
- Fluxo de Chakra revisado informa onde o Chakra pode ser sustentado.
- Chakra nos Pés possui uma progressão funcional de aderência e superfícies.
- Distribuição de Selos possui valores claros e limite mínimo de um selo.
- Moldar Chakra Básico, Intermediário e Avançado revisados remetem corretamente à ficha do Jutsu.

### Rever

- Jutsu Contínuo ainda promete repetir técnicas e reutilizar Jutsu sem selos de forma ampla demais.
- Manipulação Refinada possui apenas a frase "seus Jutsus estão na melhor forma" e precisa ser reconstruída.
- Mestre do Molde preserva alcance e desconto global antigos, conflitantes com a regra de cada Jutsu possuir sua própria ficha.
- Os requisitos entre Canalização, Fluxo, Molde e elemento precisam ser recalculados pagando fundamentos compartilhados uma única vez.

## Ordem recomendada de execução

1. Fechar a progressão geral de Rank e os bloqueios de nível.
2. Revisar Mestre do Molde, Jutsu Contínuo e Manipulação Refinada.
3. Fixar uma arquitetura e um custo comum para os cinco elementos.
4. Revisar um elemento por vez, começando por Suiton por estar incompleto.
5. Definir a regra de confronto entre elementos e entre usuários do mesmo elemento.
6. Recalcular custos das builds nos níveis 10, 25, 30, 35, 50 e 100.
7. Somente depois migrar os documentos no banco e publicar a Wiki.

## Decisões pendentes

- [x] Confirmados os níveis de liberação dos Ranks E–S e a Complexidade de Molde 1–20.
- [x] Confirmado Domínio 1 no nível 30 e Domínio 5 no nível 35.
- [x] Uma ficha pode aprender mais de um elemento, pagando integralmente cada ramo; não existe sobretaxa genérica nem elemento gratuito.
- [x] Confronto elemental direto usa POT, domínio e propriedades. Vantagem elemental concede +1 situacional uma única vez ao lado favorecido; não dobra dano.
- [ ] Definir custo, duração, área e intervalo das propriedades de campo.
- [ ] Reconstruir Suiton e seu Domínio.
- [x] Retirado o despertar automático de KKG das Skills comuns.
- [ ] Recalcular a árvore com requisitos compartilhados e bloqueios de nível.

## Decisões canônicas acrescentadas

### Múltiplas afinidades

O personagem pode desenvolver mais de uma natureza se possuir acesso narrativo ou mecânico válido. Cada afinidade, fundamento, especialização e Domínio é comprado integralmente. Fundamentos gerais de Chakra compartilhados são pagos uma vez. Comprar uma segunda natureza não reduz a primeira e não concede Kekkei Genkai; combinações de natureza dependem de linhagem, Jutsu ou regra própria.

No estágio 5, cada Afinidade concede sua **Chave de Natureza**. Combinações de Chaves cumprem o requisito elemental de uma KKG compatível, mas não concedem a KKG: ainda são obrigatórios acesso de linhagem/clã/evento, ramo próprio e requisitos específicos.

### Ciclo elemental

O ciclo padrão é `Katon > Fuuton > Raiton > Doton > Suiton > Katon`. Em colisão direta compatível, o lado favorecido recebe +1 situacional no confronto de POT. A vantagem é aplicada uma vez, mesmo que várias descrições repitam a relação. Ela não dobra dano, não garante vitória e não se aplica quando a interação concreta da ficha contradizer o ciclo.

Depois da colisão, dano, área, estado e duração seguem a técnica vencedora. O bônus energético de Revestimento de Chakra e Imbuição continua usando sua regra própria de dobrar ou reduzir pela metade somente aquele componente, nunca o dano físico inteiro.

### Mesmo elemento

Em Jutsu do mesmo elemento, compare POT e, quando a diferença estiver próxima, o estágio da especialização diretamente envolvida. Domínio Elemental serve como desempate técnico apenas quando ambos usam a mesma propriedade. Rank sozinho não vence automaticamente.

### Ambiente

Material já presente pode reduzir o custo de criação ou liberar uma aplicação somente quando a ficha declarar essa interação. A árvore geral não transforma floresta, oceano, tempestade ou montanha em controle irrestrito. Propriedades de campo sempre informam área em casas, duração em turnos, custo inicial, manutenção, intervalo de aplicação e forma de sair ou neutralizar.
