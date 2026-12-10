# Cálculos personalizados das Skills no Perfil

Quando o jogador abrir ou copiar suas Skills, o Perfil deverá complementar o texto do carrossel com os valores calculados para aquela ficha e para o estágio comprado. O texto oficial continua genérico; o cálculo personalizado é apenas uma camada de apresentação.

## Dados necessários

- atributos-base para HP, Chakra, Vigor e FOR;
- estágio comprado da Skill;
- peso corporal em quilogramas, campo que ainda precisa ser incluído na ficha;
- regra global de arredondamento: sempre para baixo, salvo exceção expressa.

## Primeiros cálculos

| Skill | Informação personalizada |
|---|---|
| Levantamento de Peso | carga normal e limite para erguer/sustentar no estágio comprado |
| Regeneração Básica | HP recuperado e Chakra gasto por uso |
| Vitalidade Contínua | HP recuperado quando o gatilho é cumprido |
| Recuperação de Fôlego | Chakra gasto e Vigor recuperado por uso |
| Força nos Ombros | limites com uma e duas mãos, acompanhados de usos permitidos |
| O Exibido | limite acima da cabeça e custo de Vigor reduzido |
| O Grande Golias | limite extremo em kg e manutenção de Chakra |

Exemplo de exibição: `Na sua ficha, esta Skill gasta 12 Chakra e recupera 26 Vigor.`

## Implementação posterior

Concluir primeiro a revisão das Skills físicas. Depois, criar calculadores por ID de Skill, evitando gravar resultados derivados no Firestore. Os valores serão calculados no navegador a partir da ficha já carregada, sem novas leituras do banco.

## Adendos na Wiki de Skills

A Wiki deverá exibir, além do carrossel: pré-requisitos, usos comuns, limitações, economia de ações, exemplos de cena, Skills relacionadas e cálculos da ficha. Skills com concentração terão uma marca própria e uma lista automática das outras Skills que disputam concentração.

Toda Skill física aprovada deverá receber ao menos um exemplo de uso na Wiki. Skills com cálculos, confronto, posição, concentração ou exceções terão exemplos numéricos e contraexemplos mostrando quando não funcionam.
