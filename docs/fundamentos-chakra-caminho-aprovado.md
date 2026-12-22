# Fundamentos de Chakra — caminho aprovado

## Estado do documento

- **Status:** decisão de design aprovada para servir como referência de conhecimento do projeto.
- **Escopo:** caminho inicial e avançado dos Fundamentos de Chakra.
- **Regra de implementação:** o texto do carrossel, da Wiki e da árvore deve permanecer sincronizado com este documento.
- **Pendências futuras:** números ainda poderão ser calibrados por testes, mas a função de cada Skill e a ordem do caminho ficam preservadas.

## Resultado visual do caminho

```text
Essência da Natureza
├── Moldar Chakra Básico
│   └── Moldar Chakra Intermediário
│       └── Moldar Chakra Avançado
│           └── Mestre do Molde de Chakra
├── Distribuição de Selos de Mão
├── Chakra nos Pés
└── Canalização Micro 3
    └── Fluxo de Chakra 2
        └── Canalização Fluida 3
            ├── Jutsu Contínuo
            └── Manipulação Refinada
                └── também exige Moldar Chakra Intermediário 1
```

Os números escritos depois do nome indicam o estágio mínimo exigido, não um custo separado.

## Regra geral de distância no tabuleiro

Quando uma Skill, Jutsu, equipamento ou mecanismo mede alcance em quadrados:

- cada quadrado ortogonal representa **2 metros**;
- o alcance diagonal é sempre **metade do alcance ortogonal**;
- qualquer fração é **arredondada para baixo**;
- a diagonal encurta o alcance; ela não usa a mesma quantidade de quadrados da linha reta;
- a regra não aumenta a distância real de uma técnica e não permite alternar direções para contornar o limite.

### Exemplos

- Alcance ortogonal de 2 quadrados: diagonal de 1 quadrado.
- Alcance ortogonal de 6 quadrados: diagonal de 3 quadrados.
- Alcance ortogonal de 9 quadrados: diagonal de 4 quadrados.
- Alcance ortogonal de 10 quadrados: diagonal de 5 quadrados.

Ao medir um percurso misto, cada quadrado diagonal consome o equivalente a **2 quadrados de alcance ortogonal**. Por exemplo, uma técnica com alcance ortogonal 10 pode alcançar 3 quadrados em linha reta e mais 3 na diagonal, pois o percurso consome 3 + 6 = 9 pontos de alcance.

## Moldar Chakra Básico

Define o primeiro domínio consciente do Chakra e abre os Ranks iniciais de Jutsu.

| Estágio | Resultado |
| --- | --- |
| 1 | Complexidade de molde 1 e acesso a Jutsus Rank E. |
| 2 | Complexidade de molde 2. |
| 3 | Complexidade de molde 3 e acesso a Rank D a partir do nível 3 do personagem. |
| 4 | Complexidade de molde 4. |
| 5 | Complexidade de molde 5 e liberação de Moldar Chakra Intermediário. |

## Moldar Chakra Intermediário

| Estágio | Resultado |
| --- | --- |
| 1 | Complexidade 6 e acesso a Rank C a partir do nível 8. |
| 2 | Complexidade 7. |
| 3 | Complexidade 8. |
| 4 | Complexidade 9. |
| 5 | Complexidade 10 e liberação de Moldar Chakra Avançado. |

## Moldar Chakra Avançado

| Estágio | Resultado |
| --- | --- |
| 1 | Complexidade 11 e acesso a Rank B a partir do nível 15. |
| 2 | Complexidade 12. |
| 3 | Complexidade 13. |
| 4 | Complexidade 14. |
| 5 | Complexidade 15 e liberação de Mestre do Molde de Chakra. |

## Mestre do Molde de Chakra

| Estágio | Resultado |
| --- | --- |
| 1 | Complexidade 16 e acesso a Rank A a partir do nível 25. |
| 2 | Complexidade 17. |
| 3 | Complexidade 18. |
| 4 | Complexidade 19. |
| 5 | Complexidade 20 e acesso a Rank S a partir do nível 35. |

O Rank liberado define o que o personagem pode aprender; não aumenta automaticamente dano, defesa, alcance ou área de um Jutsu.

## Aprendizado de Jutsus por filler

| Rank | Quantidade-base |
| --- | ---: |
| E | 1 filler |
| D | 2 fillers |
| C | 3 fillers |
| B | 4 fillers |
| A ou criação de Jutsu | 5 fillers |
| S | 6 fillers |

- Cada patamar de Rank dominado por Moldar Chakra reduz em 1 a quantidade necessária para aprender Jutsus daquele Rank.
- O mínimo é sempre 1 filler.
- Aprende-se apenas 1 Jutsu por filler.
- A redução representa domínio do molde, não aprendizado instantâneo nem autorização para ignorar requisitos particulares.

## Distribuição de Selos de Mão

| Estágio | Resultado |
| --- | --- |
| 1 | Reduz em 1 a quantidade de selos exigida. |
| 2 | Reduz em 2. |
| 3 | Reduz em 3. |
| 4 | Reduz em 4 e permite execução por palma ou contato quando o próprio Jutsu aceitar essa forma. |
| 5 | Reduz em 5 e permite selos com uma mão quando o Jutsu aceitar e ainda restar ao menos um selo. |

O mínimo continua sendo um selo quando o Jutsu exige selos. A Skill não remove preparos, materiais, concentração ou outras condições da técnica.

## Chakra nos Pés

Skill ativa e sustentada. Referência inicial de custo: 5 de Chakra para ativar e 2 por turno em combate.

| Estágio | Resultado |
| --- | --- |
| 1 | Adere a superfícies sólidas inclinadas ou verticais. |
| 2 | Sustenta-se sobre água calma. |
| 3 | Aplica a aderência pelas mãos ou por outra parte corporal compatível. |
| 4 | Atua em superfícies instáveis ou móveis; confronto pode ser pedido quando a cena justificar. |
| 5 | Corre em velocidade normal sobre superfícies compatíveis. |

Não concede voo, ação adicional ou bônus de deslocamento. Uma superfície destrutiva continua causando suas consequências.

## Canalização Micro

Canalização Micro permite aplicar Chakra diretamente a distância, sem aumentar dano, área, número de alvos ou força da técnica.

| Estágio | Linha reta | Diagonal |
| --- | ---: | ---: |
| 1 | 2 quadrados, 4 m | 1 quadrado, 2 m |
| 2 | 4 quadrados, 8 m | 2 quadrados, 4 m |
| 3 | 6 quadrados, 12 m | 3 quadrados, 6 m |
| 4 | 8 quadrados, 16 m | 4 quadrados, 8 m |
| 5 | 10 quadrados, 20 m | 5 quadrados, 10 m |

### Limites

O alcance efetivo é sempre o menor entre:

1. o alcance de Canalização Micro;
2. o alcance permitido pela técnica;
3. o alcance do equipamento ou mecanismo;
4. as condições concretas da cena.

A Skill não atravessa paredes, não concede percepção remota, não aumenta dano e não substitui Fluxo de Chakra ou Canalização Fluida. O custo pertence à técnica utilizada; Canalização Micro não cria um segundo custo por conta própria.

### Usos exemplificados

- Controlar uma marionete por fios de Chakra dentro do alcance permitido pelo mecanismo.
- Sustentar ou manipular fios de Chakra sem confundi-los com cabos físicos comuns.
- Transferir Chakra ou aplicar uma técnica médica compatível a curta distância.
- Alimentar uma armadilha, selo preparado ou mecanismo que aceite Chakra remoto.
- Revestir remotamente um objeto compatível, respeitando a técnica de revestimento.
- Conectar uma técnica sensorial ou parasitária que já possua suas próprias condições.

## Fluxo de Chakra

**Pré-requisito:** Canalização Micro 3.

| Estágio | Resultado |
| --- | --- |
| 1 | Direciona Chakra para uma ferramenta ou objeto compatível. |
| 2 | Direciona Chakra pelo próprio corpo. |
| 3 | Direciona Chakra por uma forma externa ou construção compatível. |
| 4 | Direciona Chakra para outro ser vivo quando a técnica permitir. |
| 5 | Muda o ponto de aplicação dentro do mesmo alvo, objeto ou meio, quando permitido. |

Não amplia duração, dano, quantidade de alvos ou permite sustentar duas técnicas incompatíveis.

## Canalização Fluida

**Pré-requisitos:** Fluxo de Chakra 2 e Canalização Micro 3.

| Estágio | Resultado |
| --- | --- |
| 1 | Redireciona a orientação de uma técnica sustentada. |
| 2 | Reposiciona a aplicação em um quadrado válido sem trocar de alvo. |
| 3 | Libera a primeira extensão de duração prevista pela própria técnica. |
| 4 | Permite movimento normal durante a manutenção quando a técnica aceitar. |
| 5 | Libera extensões adicionais de duração ou reposicionamento que a ficha da técnica permitir. |

Não concede ataque extra, dano adicional nem troca gratuita de alvo.

## Jutsu Contínuo

**Pré-requisito:** Canalização Fluida 3.

Os cinco estágios autorizam sustentar Jutsus contínuos, respectivamente, dos Ranks E, D, C, B e A. Técnicas Rank S mantêm regra própria.

A técnica ainda precisa possuir natureza contínua. Custos de manutenção, ações, limites e concentração continuam valendo. A Skill não permite executar duas técnicas incompatíveis simultaneamente.

## Manipulação Refinada

**Pré-requisitos:** Canalização Fluida 3 e Moldar Chakra Intermediário 1.

Em cada estágio, o jogador escolhe permanentemente uma categoria nova de refinamento:

1. direção;
2. origem;
3. forma;
4. distribuição entre alvos;
5. trajetória.

No estágio 5, as cinco categorias estarão dominadas. Cada mudança precisa ser aceita pela ficha do Jutsu. A Skill reorganiza a aplicação, mas não aumenta os totais de alcance, área, dano ou alvos.

## Critérios para implementação e Wiki

Cada card ou página dessas Skills deve mostrar:

- descrição geral;
- pré-requisitos diretamente abaixo do nome;
- efeito específico do estágio selecionado;
- custos e tipo de ativação, quando existirem;
- limites e pontos fracos;
- pelo menos um exemplo fiel de uso;
- link para a página correspondente na Wiki.

Se houver divergência entre uma descrição antiga, o carrossel e este documento, a divergência deve ser marcada para sincronização antes de liberar a compra ao jogador.
