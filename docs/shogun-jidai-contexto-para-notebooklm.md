# Shogun Jidai — contexto para análise no NotebookLM

Este material reúne o funcionamento do portal, as regras experimentais de mesa e as propostas ainda abertas. Use essa distinção na análise. Os valores de combate do piloto ainda não são regras definitivas da Wiki.

## 1. Ficha, atributos e progressão

A ficha nova começa com 100 pontos de atributos e a progressão prevê +8 por nível ganho. No nível 25, a referência é 292 pontos. No cadastro, o jogador pode deixar os atributos em zero e completar a distribuição inicial depois, pelo perfil. As fichas antigas mantêm seu conjunto legado de sete atributos.

| Atributo | Capacidade | Exemplos |
| --- | --- | --- |
| FOR · Força | Força muscular e imposição física | Golpe, agarrão, firmar a guarda, romper um laço |
| AGI · Agilidade | Velocidade, reflexos e coordenação | Esquivar, reposicionar, chegar antes do impacto |
| PER · Percepção | Atenção, sentidos e leitura do ambiente | Detectar ameaça, rastrear, reconhecer finta |
| CON · Constituição | Resistência corporal e tolerância ao desgaste | Suportar ferimento, toxina e esforço |
| INT · Intelecto | Raciocínio, memória e análise | Entender padrões e planejar um engano |
| ESP · Espírito | Vontade, estabilidade e energia espiritual | Resistir a influência mental e sustentar concentração |
| CTR · Controle de Chakra | Precisão ao moldar chakra | Guiar um laço, executar troca, manter uma forma |
| POT · Potência | Intensidade da força ou energia aplicada | Pressionar uma guarda, sustentar um laço |

**Recursos:** HP = 3 × (FOR + CON). Chakra (CH) = 2 × (ESP + INT). Vigor (VIG) = 2 × (ESP + CON). Técnica (TEC) = PER + AGI. TEC representa execução e não é uma reserva consumível no piloto. CH mede reserva, CTR mede precisão de uso e POT mede intensidade aplicada.

| Pontos brutos | 0–19 | 20–39 | 40–79 | 80–119 | 120–159 | 160–199 | 200–249 | 250–299 | 300–399 | 400–499 | 500+ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Modificador | −4 | −2 | 0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 |

**Princípio de arbitragem:** escolher o atributo pelo obstáculo. Notar a ameaça envolve PER, mover o corpo a tempo envolve AGI e suportar o efeito pode envolver CON. Só pedir dois confrontos quando forem dois obstáculos distintos.

## 2. Árvore de Skills e Wiki

Cada estágio custa um ponto. A progressão vigente começa com zero pontos de Skills e concede +2 por avanço. No nível 100, são **198 pontos pela progressão**. Fichas anteriores à migração são legado congelado e permanecem somente para consulta. Pré-requisitos podem envolver outros nós, linhagem e condições específicas. Um ramo-guia aparece para consulta e não oferece compra.

A auditoria após os ajustes de dezembro registrou **587 nós, 332 compráveis e zero compras máximas bloqueadas por referência ausente ou ciclo**. Foram corrigidas nove referências em Medicina, Magnetismo, Chakra Yin, Audição Discriminatória e Armadura de Chakra. Kekkei Genkai passou a listar os 17 estilos avançados da Wiki, com 14 novos ramos-guia ainda sem efeitos por nível. O requisito de região Vento do Magnetismo foi encontrado no cadastro sem verificação na compra.

O rank da fonte de um Jutsu deve ser registrado separadamente do rank de jogo. Para definir o rank de jogo, avaliar efeito, alcance, área, duração, custo, frequência e economia de ações.

## 3. Combate no grid — piloto

- **Rodada:** um turno por personagem. Cada um dispõe de uma ação principal, uma oportunidade de movimento comum e uma resposta.
- **Movimento comum:** um trajeto contínuo por rodada, compartilhado entre o turno e as respostas. Casas sobrando não dão um segundo trajeto.
- **Esquiva comum:** uma casa, se houver movimento e resposta disponíveis. Gastar o movimento antes permite apenas defesa estacionária ou deslocamento concedido por técnica elegível. Uma casa segura só evita o efeito se o defensor chegar antes do impacto.
- **Jutsus de movimento:** seguem custo, trajetória, alcance e janela próprios. Regras e fichas devem declarar o que a técnica consome e quando uma exceção se aplica.
- **Preparar e manter:** no piloto, preparar consome a ação e paga o custo. Liberar no gatilho usa a resposta. Manutenção não gera ataque automático. Reduzir selos não concede uma resposta por si só.

O formato A faz o deslocamento completo consumir a ação. O formato B permite um trajeto contínuo junto da ação principal e foi usado nos últimos duelos. A regra universal de esquiva e a possibilidade de usar dados continuam em aberto.

## 4. Chicote de Água e Defesa Básica

Parâmetros do piloto: 5 m de alcance, 10 CH para ativar, 4 CH por rodada de manutenção e 16 HP num acerto pleno. Um novo ataque usa a ação principal mesmo com o Chicote ativo.

| Declaração | Resolução testada |
| --- | --- |
| Chicotada contra esquiva | CTR do usuário × AGI do defensor. O defensor precisa de movimento, resposta e casa segura. Precisa superar CTR. No empate, o golpe alcança. |
| Chicotada contra guarda | POT × FOR. Com guarda cobrindo a trajetória, FOR igual ou maior permite bloqueio parcial. Caso contrário, dano pleno. |
| Laço | CTR × AGI contra resposta estacionária de retirar o membro visado. CTR precisa superar AGI para prender. Sem resposta elegível, o laço fecha se alcance e linha forem válidos. Sem dano inicial. |
| Romper laço | Ação principal, FOR × POT. FOR igual ou maior rompe. Enquanto preso, o alvo perde o deslocamento comum e mantém suas ações e respostas compatíveis. |

Foram conferidos 12 casos pontuais. Com FOR 70 (+0) de Sora contra POT 40 (+0) de Nami, Defesa Básica 5 reduziu a chicotada de 16 para 11 HP. Um laço, em vez disso, teria empatado CTR 80 (+1) contra AGI 80 (+1) e falhado se Sora usasse a resposta. Falta testar a regra em duelo completo.

## 5. Kawarimi, Shunshin e Bunshin — propostas

### Kawarimi

Na proposta mais recente, é uma **ação geral** declarada antes do impacto. Após tentar, o personagem encerra sua participação na rodada, mesmo em caso de falha. Custa como Jutsu Rank E. A casa de chegada precisa estar livre. O alcance exato deve ser calibrado com outras técnicas de deslocamento.

Compare **CTR do usuário × atributo de execução do ataque**. CTR menor falha. No empate, o personagem troca e recebe **¼ do dano que sofreria**. CTR maior permite evitar o dano se a chegada estiver fora da trajetória ou área. Depois da troca, **PER do perseguidor × PER do usuário** resolve o rastreamento. Se o perseguidor vencer, identifica a casa. Se perder, perde o rastro. Revelar só a direção no empate ainda é proposta. A ideia anterior de preparação obrigatória é uma versão histórica do piloto.

### Shunshin

**AGI** decide se o personagem chega a tempo. **CTR** entra quando existe uma dificuldade concreta de controlar a chegada. A ficha deve definir alcance, custo, terreno e janela. A proposta inicial usa o próprio turno e exige autorização expressa na técnica para uso como resposta.

### Bunshin

**CTR** governa a formação do clone. Para distinguir quem age como o original, a formulação mais recente propõe **INT do criador × PER do observador**. Um clone ilusório engana sem causar dano, ocupar espaço físico ou interceptar projéteis.

Quando a variante prevê divisão, paga-se a conjuração e divide-se **CH e VIG atuais por 1 + número de clones**. Eventual resto inteiro fica com o original. Cada unidade usa a própria reserva. Ao ser destruído, o clone devolve saldo e experiências. Os recursos gastos permanecem debitados. Desfazer voluntariamente para recuperar saldo e informação é uma variação a testar. No piloto, ordenar ataque de clone usa a ação principal do criador e produz um ataque.

Exemplo: 90 CH e 60 VIG após conjurar, com dois clones, viram três partes de 30 CH e 20 VIG. Um clone que gaste 10 CH e 6 VIG devolve 20 CH, 14 VIG e as experiências. Com cinco clones, a parcela cai para 15 CH e 10 VIG por unidade.

| Rank de jogo proposto | Tipo | Capacidade distintiva |
| --- | --- | --- |
| E | Bunshin básico | Imagem sem corpo |
| D | Clone físico simples | Tarefas simples perto do criador |
| C | Clone elemental | Corpo e ação sob comando, com limite de meio, duração ou alcance |
| B | Clone das Sombras | Autonomia, divisão das reservas e retorno de saldo e experiências |
| A | Múltiplos Clones das Sombras | Mais clones e parcelas menores, com o mesmo limite de ataques do piloto |

O elemento por si só não define rank. Uma variante elemental com as capacidades do Rank B merece avaliação no mesmo patamar. Rank S fica em aberto. A busca local não confirmou fichas de Bunshin com rank cadastrado. Há sete casos de referência, e foi conferida a conta de um quarto de dano e da devolução de CH/VIG.

## 6. Testes com agentes e validação de dano

Cada duelo usa dois agentes independentes. Cada agente recebe a própria ficha completa, o estado visível do rival e o objetivo de sobreviver e derrotá-lo numa arena sem fuga. O árbitro recebe as declarações e valida trajetória, alcance, custos e efeitos. Os agentes devem declarar ação, trajeto, resposta condicional e casa de destino.

No duelo de nível 25, Sora usou Taijutsu e defesa corporal, com 405 HP. Nami usou Suiton e tinha Katon como recurso complementar, com 111 HP. Foram comparadas duas rodadas em Luna 5.6 e Luna 6, mais uma rodada em Luna 6. Surgiram problemas como liberar uma parede antes do preparo, inventar uma variante de técnica e deixar o destino da esquiva indefinido. É uma amostra pequena para identificar ambiguidades, insuficiente para ranquear modelos.

**Validação pendente:** separar acerto, mitigação e dano final. Comparar dano por ação, gastos de CH/VIG, barreiras e rodadas até derrota em cenários equivalentes. Testar alvo em movimento, alvo sem movimento disponível, área, ataque pleno e bloqueio parcial. Medir também o efeito de permitir ataques adicionais de clones. Manter os números atuais como parâmetros do piloto até a validação.

## 7. Recursos recentes do portal

- **Cadastro:** criação de ficha adicional na sessão atual, busca de clãs durante a digitação, ajuda por atributo, foto JPG/PNG e opção de adiar a distribuição inicial.
- **Perfil:** tabela de atributos, radar escuro e foto do personagem. As fichas legadas conservam o editor.
- **Exportação:** PNG quadrado com retrato maior e versão em texto. Especialidade pelo ramo com mais pontos investidos, incluindo empates. Rank fica em branco por convenção visual, representado por um traço. Filiação aparece quando registrada.
- **Árvore e Invocações:** categorias centralizadas e navegação compartilhada. Na árvore, cartões mostram estado e estágio, com opção de recolher ramos.

## 8. Pedido de análise ao NotebookLM

1. Separe comportamento implementado, regras testadas, hipóteses e decisões pendentes. Indique divergências entre as fontes.
2. Procure brechas de ação, resposta e movimento. Verifique em especial Kawarimi depois de agir e ataques de clones.
3. Revise os pares de atributos e os empates. Identifique disputas com atributos redundantes ou que não representem o obstáculo.
4. Monte uma matriz curta de testes de dano com estado inicial, variável alterada, medida e critério de aprovação.
5. Avalie o ranking dos Bunshins por corpo, autonomia, alcance, quantidade e retorno de memória.
6. Proponha uma ordem para validar as regras antes de publicar na Wiki e marque quais conclusões exigem mais rodadas ou novas fichas.

## Fontes complementares

- [Matriz Universal de Confrontos](Matriz_Universal_de_Confrontos_Shogun_Jidai.md)
- [Proposta de ações e movimento por rodada](proposta-acoes-movimento-por-rodada.md)
- [Piloto de combate híbrido](teste-combate-hibrido-acoes.md)
- [Duelo de nível 25 de Sora e Nami](duelo-escrito-nivel-25-sora-nami.md)
- [Testes de Kawarimi, Shunshin e Bunshin](testes-kawarimi-shunshin-bunshin.md)
- [Fórmulas implementadas no portal](../ficha-base.js)
