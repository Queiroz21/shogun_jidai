# Teste de mesa de Yang A

Simulação para validação antes da publicação. Os números de sangramento e os custos dos Jutsus da cena são parâmetros do teste.

## Triagem em três rodadas

O médico começa com 60 CH, uma tala, Costurar Tecido Básico 5, Emendar Ossos com Itens 3 e os requisitos de compra correspondentes. Três aliados estão sem Chakra. A começa com 42 de 60 HP, dois cortes profundos que causariam 3 HP de sangramento cada ao fim de cada rodada. B tem 34 de 60 HP e uma fratura na perna. C tem 40 de 60 HP e mantém o grupo protegido. O médico tem uma ação por rodada e os aliados estão ao alcance de contato durante os procedimentos.

| Rodada | Ação do médico | Resultado | Saldo do médico |
|---|---|---|---:|
| 1 | Costurar Tecido Básico 5 em A, antes do sangramento da rodada | Fecha os dois cortes numa ação. Evita os 6 HP do sangramento previsto. A segue com 42 HP. | 50 CH |
| 2 | Emendar Ossos com Itens 3 em B | Gasta a tala e estabiliza a perna. Na cena, B pode sair andando devagar. Continua com 34 HP. | 40 CH |
| 3 | Transferência de Chakra | Distribui Chakra conforme o cenário abaixo. Cada variante recomeça a rodada com o mesmo saldo. | 31, 24 ou 17 CH |

Se o médico priorizar a fratura na primeira rodada e fechar os cortes na segunda, A sofre 6 HP ao fim da primeira rodada e chega à costura com 36 HP. Costura e tala não recuperam HP já perdido. Como comparação, trocar a doação da rodada 3 por Regeneração Superficial 3 em A custaria 12 CH, elevaria A de 42 para 57 HP e deixaria o médico com 28 CH. O tratamento de aliado pressupõe Fluxo de Chakra 4.

## Transferência na rodada 3

| Estágio | Desconto do doador | A recebe | B recebe | C recebe | Custo do doador | Saldo do doador |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 10% | 10 CH | — | — | 9 CH | 31 CH |
| 3 | 20% | 12 CH | 8 CH | — | 16 CH | 24 CH |
| 5 | 25% | 12 CH | 10 CH | 8 CH | 23 CH | 17 CH |

O desconto incide uma vez sobre a soma efetivamente recebida. Arredonde o custo do doador para cima em CH inteiro. No estágio 5, 30 × 0,75 = 22,5, que custa 23 CH. Cada aliado pode gastar a própria reserva na ação dele. Exemplo: C recebe 8 CH e gasta 8 CH num Jutsu conhecido no próprio turno, ficando com 0 CH.

## Limites e tentativa de loop

- **Reserva quase cheia.** A tem 17 de 20 CH e foi indicado para receber 12. B tem espaço para os 8 previstos. A recebe 3, B recebe 8. O custo do estágio 5 incide em 11 CH e arredonda de 8,25 para 9 CH. O excedente não é redistribuído automaticamente.
- **Saldo insuficiente.** Com 22 CH próprios, o médico não pode confirmar 30 CH de entrega. Uma declaração reduzida de 29 CH custa 22 CH; se houver espaço e contato, pode entregar 29. Se a tentativa for recusada, ninguém recebe Chakra.
- **Alvo excedente.** No estágio 3, a distribuição 8 + 8 + 4 para três alvos é inválida, mesmo totalizando 20 CH. O teto é de dois alvos.
- **Tentativa de ida e volta.** Com o estágio 5, A gasta 23 CH e entrega 30 CH a B. Se B puder transferir os mesmos 30 CH de volta por 23 CH, ele termina com 7 CH e A também fica 7 CH acima do saldo anterior. Limitar a uma vez por rodada apenas atrasa esse ganho.
- **Trava.** Registre quanto da reserva atual veio de transferências desde o último descanso completo. Só o saldo próprio pode pagar outra transferência. B começou com 0 e recebeu 30, então tem 30 CH para uso normal e 0 CH elegível para doação. Ao usar um Jutsu, desconte primeiro do saldo recebido. A marcação fica na ficha de cena entre encontros e termina ao concluir um descanso completo.

## Reteste entre cenas

| Passo | Reserva do aliado | Saldo marcado | Saldo elegível para doar | Resultado |
|---|---:|---:|---:|---|
| Recebe 30 CH na cena 1 | 30 | 30 | 0 | Pode usar os 30 CH em Jutsus. |
| Fecha e reabre a cena | 30 | 30 | 0 | A tentativa de devolver Chakra é bloqueada. |
| Descanso parcial com recuperação de 5 CH próprios, como parâmetro do teste | 35 | 30 | 5 | Uma transferência de 10 CH no estágio 1 exige 9 CH próprios e é bloqueada. |
| Gasta 12 CH em um Jutsu | 23 | 18 | 5 | O gasto sai primeiro do saldo marcado. |
| Conclui descanso completo, com reserva máxima de 40 CH no cenário | 40 | 0 | 40 | A transferência volta a usar o saldo normal. |

Um segundo teste alternou vinte reaberturas de cena e mudanças sem recuperação: o saldo marcado continuou em 30 CH e todas as tentativas de devolução falharam. Começar um descanso completo sem terminá-lo também não limpa a marcação. A regra usa o descanso completo que o jogo reconhece e não cria uma nova ação de descanso.

## Resultado

Conferidos os três descontos, a reserva quase cheia, o saldo insuficiente, o teto de alvos e o bloqueio de devolução entre cenas até o descanso completo. A potência do desconto de 25% depende do acesso por contato e da oportunidade de gastar uma ação sob pressão inimiga. A validação é uma simulação de regra de mesa, com o saldo marcado registrado pelos participantes.
