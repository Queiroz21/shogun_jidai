# Progressão oficial de nível, XP, Perks e atributos

Estado: regra vigente para fichas novas.

## Princípios

- XP não é moeda e não compra Skills, dano, defesa, alcance ou qualquer outro efeito.
- XP acumulado determina somente o nível do personagem.
- Cada nível conquistado concede **2 pontos de Perk** para a árvore de Skills.
- Cada nível conquistado acrescenta **8 pontos ao orçamento de atributos** da ficha nova.
- Cada estágio comprado na árvore consome a quantidade de pontos indicada pela própria Skill.
- Pontos investidos não podem ser redistribuídos enquanto não existir uma regra específica de redefinição.
- O nível máximo normal é **100**. Fichas de teste que já estejam acima do nível 100 são exceções de desenvolvimento e não definem a progressão dos jogadores.
- Fichas legadas permanecem congeladas e não recebem XP, níveis, Perks ou atributos.

## Curva de XP

Até o nível 20, o custo do próximo avanço cresce em 100 XP por nível. A partir do nível 20, cresce em 200 XP por nível. O XP acumulado necessário para alcançar o nível `N` é:

- até o nível 20: `XP(N) = 50 × N × (N − 1)`
- depois do nível 20: `XP(N) = 50 × N × (N − 1) + 50 × (N − 20) × (N − 19)`

A fórmula do site fica em `nivel-xp.js` e se repete em `xpParaNivel()` no `firestore.rules`. Ninguém perde nível: a ficha só sobe quando o XP alcança o próximo valor da curva.

| Nível | XP acumulado | XP para o próximo | Perks acumulados | Atributos totais da ficha nova |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 100 | 0 | 100 |
| 10 | 4.500 | 1.000 | 18 | 172 |
| 25 | 31.500 | 3.100 | 48 | 292 |
| 50 | 169.000 | 8.100 | 98 | 492 |
| 100 | 819.000 | — | 198 | 892 |

## Skills e confrontos

- Não existe uma regra geral de sete níveis para caminhos ou Skills. Cada Skill usa a quantidade de estágios declarada em sua ficha.
- Um caminho que soma 15 pontos custa 15 Perks, independentemente da quantidade de Skills ou estágios que o compõem.
- Confrontos não comparam automaticamente o nível de duas Skills. Comparam os atributos e modificadores indicados pela situação; a Skill só interfere quando seu texto trouxer uma regra objetiva para aquele confronto.
- O nível de personagem e o XP não aumentam efeitos por conta própria. Dano, defesa, alcance, custo, duração e outras grandezas só mudam quando uma regra de atributo, Skill, Jutsu, item, clã ou condição disser que mudam.

## Processamento após avaliação

O Admin avalia a cena e concede o XP. Ao aprovar, o sistema soma o XP, calcula todos os níveis alcançados e credita 2 pontos de Perk por avanço no saldo da ficha na mesma operação. A progressão vale imediatamente, inclusive quando o jogador está desconectado.

Apenas o jogador escolhe e confirma quais Skills e estágios comprar na árvore da própria ficha. O débito acontece quando o jogador efetiva a compra. O Admin é responsável somente pela concessão de pontos nessa progressão. A aprovação de XP não compra, escolhe nem altera Skills do jogador.
