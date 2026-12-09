# Kawarimi, Shunshin e Bunshin — propostas e testes de combate

Registro para revisão antes de publicar na Wiki. As disputas usam os modificadores de patamar. Custos e alcances sem valores definidos continuam em aberto.

## Kawarimi — substituição

É uma ação geral que pode ser declarada antes do impacto. Depois da tentativa, o personagem encerra sua participação na rodada, inclusive se falhar. Paga o custo de um Jutsu Rank E. A chegada deve ser livre e estar dentro do alcance da técnica. O alcance exato será comparado com outros deslocamentos de Rank E.

Compare **CTR do usuário** com o atributo que governa a execução do ataque, como **AGI** num soco ou **CTR** num Chicote guiado.

| Resultado | Efeito |
| --- | --- |
| CTR menor | A troca falha. O ataque resolve normalmente. |
| Empate | A troca ocorre e o usuário sofre um quarto do dano que sofreria sem ela. |
| CTR maior | A troca ocorre a tempo. A técnica evita o dano se a chegada estiver fora da trajetória ou da área. |

Após uma troca, compare **PER do perseguidor × PER do usuário**, se o perseguidor puder observar a situação. Se vencer, identifica a casa de chegada. Se perder, perde o rastro. No empate, a proposta é revelar só a direção. Esse resultado não concede outra ação. Chegar a uma casa ainda coberta pelo ataque não garante proteção.

## Shunshin — deslocamento rápido

**AGI** determina se o personagem chega a tempo quando disputa uma janela. **CTR** governa o controle da chegada se houver uma dificuldade concreta, como parar num espaço apertado. Use um confronto para o obstáculo relevante. Só teste os dois atributos se houver dois obstáculos distintos.

A técnica concede deslocamento próprio, com custo, alcance e janela definidos na ficha. A proposta inicial é permitir no próprio turno. Uso como resposta precisa de autorização explícita. O trajeto deve ser transitável. Cruzar uma área ameaçada ainda pode expor o usuário ao efeito.

## Bunshin físico — divisão, retorno e aprendizado

Aplicar a divisão a variantes com corpo que preveem esse efeito. Pagar o custo de conjurar antes de dividir o **CH e o VIG atuais** igualmente entre o original e os clones criados. Se sobrar um ponto por arredondamento, ele fica com o original. Cada unidade só pode gastar da sua parcela.

**Cada reserva é dividida por 1 + número de clones.** Quanto mais clones, menor a parcela de cada um, inclusive a do original. Com **90 CH e 60 VIG** depois da conjuração:

| Clones criados | Partes, contando o original | CH e VIG por unidade |
| ---: | ---: | ---: |
| 1 | 2 | 45 CH e 30 VIG |
| 2 | 3 | 30 CH e 20 VIG |
| 5 | 6 | 15 CH e 10 VIG |

Quando um clone for destruído, o original recebe o **CH e o VIG que sobraram**, junto com as lembranças e o aprendizado daquele clone. Os pontos já gastos entram na contabilidade da ficha e não são recuperados. Esta é a interpretação inicial para evitar que criar e destruir clones reponha reservas. Proposta para testar também o retorno ao desfazer voluntariamente a técnica.

- **CTR** governa a formação do clone. Quando a dúvida for qual deles age como o original, compare **INT do criador × PER do observador**. O aprendizado que retorna inclui o que o clone viu ou praticou. Ganho de XP ou domínio de técnica fica para uma regra própria.
- Permitir tarefas distintas aos clones dentro da capacidade da variante. No piloto, o comando ofensivo usa a ação principal do criador e gera um ataque. Testar ataques adicionais como variante separada quando formos validar dano.
- Um Bunshin ilusório segue a ficha da ilusão, sem reserva física ou ataque próprio. A regra de divisão e retorno só se aplica quando a variante a concede.

## Ranking proposto dos Bunshins

Ranks de jogo provisórios para Shogun Jidai. A progressão considera o que o clone pode fazer, quanto se afasta do original e o que devolve ao desaparecer. O dano e o custo de recursos ainda serão validados.

| Rank | Tipo | Capacidades propostas |
| --- | --- | --- |
| E | Bunshin básico | Imagem para enganar. Sem corpo, interação física ou divisão de CH e VIG. |
| D | Clone físico simples | Pode ocupar espaço e executar tarefas simples. Atua perto do criador. Sem ações ofensivas independentes ou retorno de memória por padrão. |
| C | Clone elemental | Corpo de água, terra, madeira ou outro meio previsto pela técnica. Pode atacar sob comando e tem uma restrição de alcance, meio ou duração. Efeitos ao se desfazer precisam estar na ficha. |
| B | Clone das Sombras | Clone físico com autonomia para tarefas. Divide CH e VIG com o original e devolve saldo e experiências quando se desfaz. No piloto, ordenar um ataque continua usando a ação principal do criador. |
| A | Múltiplos Clones das Sombras | Amplia a quantidade de clones do Rank B. A reserva continua dividida por original mais clones. O aumento de quantidade não concede ataques adicionais no piloto. |

O elemento não define o rank sozinho. Um clone elemental que replique as capacidades dos Clones das Sombras deve ser avaliado no mesmo patamar. Madeira fica como exemplo de meio físico, com o rank da técnica específica em aberto até revisar sua ficha. Reservar Rank S para uma variante excepcional que passe por teste próprio.

## Casos de referência

| Caso | Entrada de teste | Resultado esperado |
| --- | --- | --- |
| Kawarimi vence a troca, perde o rastro | CTR +2 contra AGI +1. PER do usuário +0 contra PER do perseguidor +2. Chegada livre e segura. | Evita o dano. O perseguidor identifica a chegada. |
| Kawarimi empata | CTR +1 contra CTR +1. Dano que passaria: 32. Chegada segura. | Troca, recebe 8 HP de dano e encerra a participação na rodada. |
| Kawarimi falha | CTR +0 contra AGI +1. | Não troca. O ataque resolve normalmente. |
| Shunshin interrompido pela geometria | Destino atrás de uma parede que fecha o trajeto. | Destino inválido mesmo com AGI alta. |
| Shunshin em janela disputada | O trajeto é válido, mas o adversário disputa o momento da chegada. | Compara AGI na disputa de tempo. CTR só entra se houver dificuldade adicional de controle. |
| Bunshin divide e retorna | Depois de conjurar, 90 CH e 60 VIG. Dois clones: cada unidade recebe 30 CH e 20 VIG. Um clone gasta 10 CH e 6 VIG antes de ser destruído. | O original recebe 20 CH e 14 VIG do clone, além das lembranças. Os 10 CH e 6 VIG gastos continuam debitados. |
| Bunshin não multiplica ações | Dois clones físicos podem atacar e há uma ação principal disponível. | No piloto, o criador pode ordenar um ataque, resolvido com o atributo pertinente ao golpe. |

No próximo duelo, registrar CH e VIG de cada unidade, posição, janela usada e resultado do confronto. Fazer a validação de dano em seguida, medindo dano por ação, mitigação e gasto de recursos sob as mesmas condições iniciais. A regra para arredondar um quarto de dano fracionário permanece aberta.
