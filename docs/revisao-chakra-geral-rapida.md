# Revisão rápida e canônica da árvore geral de Chakra

## Objetivo

Fechar o núcleo compartilhado que sustenta Elemental, Yin, Yang, Espaço-Tempo, Sensorial, Senjutsu, invocações e selamentos sem permitir especialização completa cedo demais.

## Separação obrigatória

- **Reserva de Chakra:** quanto recurso o personagem possui.
- **Controle, CTR:** precisão e estabilidade da execução.
- **Molde:** complexidade estrutural que consegue formar.
- **Rank:** permissão mínima para aprender uma técnica.
- **Especialização:** propriedades elementais, mentais, espaciais ou médicas que domina.
- **Jutsu:** custo, dano, alcance, área, duração, alvos e efeitos concretos.

Nenhuma Skill geral concede dano, alcance, desconto, elemento, ação extra ou Jutsu gratuitamente.

## Molde e Rank

Cada Jutsu passa a declarar **Complexidade de Molde**, de 1 a 20. O personagem precisa possuir estágio igual ou superior. Cada bloco possui cinco estágios e custa cinco Perks quando maximizado.

| Bloco | Complexidade | Rank liberado |
|---|---:|---|
| Moldar Chakra Básico 1–5 | 1–5 | E no estágio 1; D no estágio 3 e personagem nível 3 |
| Moldar Chakra Intermediário 1–5 | 6–10 | C no estágio 1 e personagem nível 8 |
| Moldar Chakra Avançado 1–5 | 11–15 | B no estágio 1 e personagem nível 15 |
| Mestre do Molde 1–5 | 16–20 | A no estágio 1 e personagem nível 25; S no estágio 5 e nível 35 |

Rank e Complexidade são requisitos simultâneos. Uma técnica Rank C pode exigir Complexidade 6 ou 10 conforme sua estrutura. Comprar um bloco não ensina técnicas nem reduz seus custos.

## Fundamentos compartilhados

### Distribuição de Selos de Mão

Reduz 1–5 selos até o mínimo normal de um. Execução sem selos, com uma mão ou por contato só existe quando a ficha do Jutsu autorizar.

### Canalização Micro

Aplicação direta de Chakra a 2, 4, 6, 8 ou 10 metros. Não altera o alcance de projéteis ou Jutsus que possuam alcance próprio.

### Fluxo de Chakra

Estágios: ferramenta, próprio corpo, técnica contínua, outro ser vivo autorizado e mudança do ponto de aplicação no mesmo alvo ou meio. Não cria o efeito aplicado.

### Chakra nos Pés

Estágios: escalada, água calma, outras partes do corpo, superfície instável e corrida normal. Pressão, onda, dano ou disputa exigem CTR quando houver risco real.

### Canalização Fluida

Estágios: redirecionamento, reposicionamento curto, primeira extensão de duração, movimento normal durante manutenção e extensões adicionais permitidas pela ficha.

### Jutsu Contínuo

Permite sustentar uma técnica marcada como contínua, pagando sua manutenção: Rank E, D, C, B ou A por estágio. Rank S contínuo exige regra própria. Manter não repete dano, ataque ou efeito automaticamente; a ficha informa quando uma ação é necessária.

### Manipulação Refinada

Permite alterar uma propriedade marcada como ajustável na ficha: direção, ponto de origem, forma, distribuição ou trajetória, uma categoria por estágio até cinco. Não aumenta números e não altera propriedade não autorizada.

## Regra universal de concentração

Quando uma técnica exige concentração:

1. dano, controle, inconsciência ou técnica de interrupção pode abrir confronto;
2. use CTR para sustentar contra o modificador ou dificuldade da interrupção;
3. vitória mantém; empate mantém até o fim do turno e impede extensão; derrota encerra;
4. duas concentrações simultâneas exigem permissão expressa;
5. manter uma técnica não concede ação adicional.

## Arquitetura após o núcleo

```text
Chakra geral
├─ Molde 1–20 e permissão de Rank
├─ Canalização, Fluxo, Selos e sustentação
├─ Elemental: cinco naturezas e seus Domínios
├─ Yang: criação, alteração, medicina, transferência e Senjutsu
├─ Yin: meios de transmissão e disciplinas mentais
├─ Espaço-Tempo: âncoras, invocação e selamento
└─ Sensorial: sentidos, detecção e assinatura de Chakra
```

## Corte inicial de 20 Perks

Com 20 pontos, o jogador pode maximizar o Molde geral ou combinar parte dele com fundamentos. Isso cria escolha real: acesso técnico amplo ou execução mais versátil. Especialização Elemental, Yin ou Espacial completa permanece além dessa faixa.

## Ordem da continuação

1. publicar núcleo geral;
2. fechar Espaço-Tempo, porque invocações e selamentos dependem do núcleo;
3. fechar os cinco elementos com estrutura equivalente;
4. revisar Yin com meios separados dos efeitos;
5. revisar Yang, Sensorial e convergências.
