# Ficha de teste · Maykon Juugo · nível 25

Fonte: valores informados pelo jogador em 7 de dezembro de 2026. Esta ficha é uma **entrada de simulação**; não altera a ficha do portal, nem presume Skills, Jutsus, equipamentos ou efeitos de clã.

| Recurso | Valor informado |
|---|---:|
| HP | 258 |
| Chakra | 128 |
| Vigor | 144 |
| Técnica (TEC) | 75 |

| Atributo-base | Valor | Modificador pela régua atual |
|---|---:|---:|
| Força (FOR) | 48 | 0 |
| Agilidade (AGI) | 41 | 0 |
| Percepção (PER) | 34 | -2 |
| Constituição (CON) | 38 | -2 |
| Intelecto (INT) | 30 | -2 |
| Espírito (ESP) | 34 | -2 |
| Controle de Chakra (CTR) | 31 | -2 |
| Potência (POT) | 36 | -2 |

## Conferência antes de atribuir vantagem em combate

- Os oito atributos-base somam **292**, exatamente o orçamento do nível 25: **100 pontos iniciais + 24 avanços × 8 pontos = 292**. A distribuição está correta.
- **TEC = PER + AGI = 34 + 41 = 75**, compatível com a ficha informada.
- Os recursos conferem com a regra implementada em `ficha-base.js`: **HP = 3 × (FOR + CON) = 258**, **Chakra = 2 × (ESP + INT) = 128** e **Vigor = 2 × (ESP + CON) = 144**. A referência antiga que omite esses multiplicadores está desatualizada para esta ficha.
- As comparações de atributos usam modificadores primeiro; Skills, estágios, equipamento, estado e terreno ainda precisam ser informados. TEC 75 é composto e não substitui automaticamente o atributo pedido por cada confronto.

## Uso nos próximos testes híbridos

Incluir Maykon como terceiro participante do nível 25, com **258 HP / 128 CH / 144 VIG** iniciais. Testar ao menos três posições: alvo de ataque físico, usuário de resposta estacionária e combatente que precisa escolher entre esquiva com movimento e avanço no próprio turno. A [build de 72 pontos](../data/simulacoes/maykon-juugo-nivel-25.json) foi escolhida para estes testes após o jogador definir o conceito de **tanque de guerra Juugo com Fogo, Vento e Água**. Ela respeita os pré-requisitos do snapshot, mas não representa compras confirmadas da conta. Propriedades de clã que não constam da ficha enviada não são presumidas.

**Validação:** atributos, TEC e recursos fecham com o orçamento e com o cálculo da ficha atual. A [simulação refeita](recalculo-simulacoes-atributos-skills-combate.md) compara uma build de teste para Maykon com Sora e Nami; equipamentos, propriedades de clã e fichas mecânicas completas dos Jutsus continuam em revisão.

## Afinidades e arsenal de teste

O jogador informou afinidade com **Fogo, Vento e Água**. A tabela propõe um arsenal para simular essas três naturezas; **afinidade não confirma posse, maestria nem requisito de uso**. Os Ranks abaixo são da fonte da Wiki, não Ranks aprovados para o RPG.

| Natureza | Técnica do catálogo | Rank na fonte | Papel no teste | Estado mecânico no Shogun Jidai |
|---|---|---|---|---|
| Fogo | Estilo Fogo: Técnica da Grande Bola de Fogo (*Katon: Gōkakyū no Jutsu*) | C | Pressão de área à frente | Piloto anterior: 25 CH, 42 HP, 5–15 m e recarga de duas rodadas; área exata em revisão. |
| Vento | Estilo Vento: Palma Vendaval | C | Reposicionamento ou pressão | Catálogo registra uso ofensivo e suplementar, alcance curto/médio e variantes de selos. Custo, deslocamento, dano e resposta em revisão. |
| Vento | Estilo Vento: Esfera de Vácuo | B | Projétil de vento | Catálogo registra três selos e alcance curto/médio/longo. Custo, formato, dano e resposta em revisão. |
| Água | Chicote do Fluxo de Água | Não confirmado nesta ficha | Ataque ou laço próximo | Piloto anterior: 10 CH, até 5 m, 16 HP na chicotada e 4 CH de manutenção; confronto de laço separado. |
| Água | Formação da Parede de Água (*Suiton: Suijinheki*) | B | Cobertura contra ataque | Piloto anterior: 50 CH, 60 HP de integridade; preparação como resposta e manutenção dependem da ficha final. |

**Combinação Fogo + Vento:** testar Palma Vendaval para alterar posição ou linha e, em outra ação, Grande Bola. Não somar dano, alcance nem conceder uma segunda conjuração apenas pela combinação das afinidades. Se a Staff aprovar uma técnica combinada específica do catálogo, ela terá ficha e custo próprios.

**Orçamento de Skill:** no nível 25, o cadastro atual concede **72 pontos de Skill** por progressão (zero iniciais e 24 avanços × 3). A build de teste gasta **72/72** em 17 Skills. As compras reais de Maykon não foram informadas; o arsenal acima permanece uma proposta de simulação.
