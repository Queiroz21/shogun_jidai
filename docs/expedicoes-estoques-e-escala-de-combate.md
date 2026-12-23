# Shogun Jidai — estoques, expedições e escala de combate

Relatório de trabalho de 12/12/2026. A roleta e a consulta dos estoques estão implementadas no código. Os preços e perfis de encontro são parâmetros de piloto. O fluxo de entrega de missão, produção de bentos e venda ainda usa validação da mesa. Uma rolagem não concede dinheiro, XP ou itens.

As regras confirmadas de bento em cena, pesca, negociação com NPCs, reconhecimento e valores de referência estão na [Wiki de Exploração](../exploracao.html). Encontros e escala de combate continuam em revisão.

## Estoques e papéis

| Estoque | Operação | Responsável |
| --- | --- | --- |
| Personagem | Consultar a ficha e os itens que ainda estão ativos, incluindo o estado à venda | Conta autorizada a ler aquela ficha |
| Personagem | Receber, comprar, vender ou gastar conforme os fluxos já existentes | Regras atuais da Loja, da ficha e da ADM |
| Coletivo | Consultar saldos e movimentações recentes e adicionar lotes com justificativa | Líder, vice e membros |
| Coletivo | Gastar em construções ou corrigir saldo, com justificativa | Líder e vice ativo |

O estoque coletivo segue a vila ou assentamento cadastrado no mapa. Na janela do mapa local, **Estoque da vila** disponibiliza o saldo para líder, vice e membros. O estoque coletivo é separado do inventário pessoal. Uma movimentação grava o saldo e a entrada imutável de histórico na mesma transação. O saldo mínimo é zero. O depósito manual registra a entrada de um lote de recursos.

Para uma construção, líder ou vice usa a receita do prédio. O mapa grava a construção e todos os débitos na mesma transação. O custo sobe a partir do Povoado, com quantidades maiores e ranks mínimos. Exemplo de obra padrão no Povoado: 55 unidades de madeira E+, 30 de minério D+ e 20 de insumo. Se um membro com Senjutsu e Mokuton liberado participar, a liderança registra o nome na movimentação. Essa contribuição cobre a madeira da obra.

O fluxo de doação e transferência entre estoques precisa da mesma atomicidade: saída e entrada na mesma operação e um identificador por entrega. Até existir esse fluxo, uma anotação no estoque coletivo não retira um item pessoal, não compra nada e não pode ser usada como prova de transferência. O histórico guarda autor, data, item, motivo e saldos anterior e novo.

## Bento e logística

Usar as 30 receitas de ofícios existentes, de E a S, com versões regionais. Cada receita informa proteína, vegetal, complementos, extras e estação. Respeitar o rank mínimo do ingrediente e a origem do bônus. Não presumir que carne de rank superior aumenta automaticamente o rank do bento pronto.

1. O mapa dispensa bento para caçada ou expedição simples, de E a C, inteiramente na própria região e com menos de um dia de cena. Para as demais viagens, o rank mínimo do bento usa a extensão e os territórios cruzados. Ao vincular a cena, é possível declarar que o bento será preparado nela.
2. Separar os ingredientes e conferir a estação. A proteína vem de caça ou pesca. Vegetais e outros insumos vêm da coleta ou compra.
3. Na cozinha, debitar os ingredientes do estoque de origem e creditar os bentos em uma transação. Registrar receita, lote, região e eventual bônus; os itens e efeitos são os registrados na receita utilizada.
4. Distribuir um bento válido por viajante. Vincular o consumo à aprovação da viagem e marcar aquele item como utilizado. Até automatizar, a aprovação e o consumo seguem o procedimento da ADM.

**Exemplo de mesa:** preparar Bento E de Patrulha da Floresta com uma proteína comestível elegível, um vegetal de rank E ou maior, os complementos da receita e uma caixa simples. A equipe registra de qual lote vieram os ingredientes. Uma caçada que já financiou uma venda precisa de outro lote para abastecer essa receita.

## Missões de exploração

O clã abre um contrato com região, rank disponível naquela área, objetivo, membros, responsável e bento previsto. A mesa confirma o local e a preparação. Depois da cena, valida o que foi recuperado e encerra o contrato uma única vez.

| Atividade | Escolha antes de partir | Confronto ou obstáculo | Retorno útil |
| --- | --- | --- | --- |
| Pesca | Habitat, espécie e utensílio mundano ou Jutsu compatível | PER para localizar o ponto. AGI ou FOR se a dificuldade for controlar a linha ou recolher a presa. Só testar a etapa disputada. | Proteína, materiais e lote para venda |
| Caçada | Presa, grupo mínimo, horário, utensílios e plano de transporte | PER para seguir o rastro. Resolver combate apenas se a presa ou um encontro ameaçar o grupo. | Carne, partes alquímicas e materiais |
| Coleta | Item, quantidade e NPC para pedir, comprar ou negociar | Resolva a ajuda ou o favor negociado. Numa extração direta, use FOR para esforço físico ou CTR se o recurso exigir manipular chakra. | Minérios, ervas, madeira, vegetais e insumos |
| Reconhecimento | Ponto de interesse e Dōjutsu, Skill ou Jutsu de análise | Alcance, duração e informação revelada pela habilidade. A mesa pode conceder retirada com evidência parcial. | Rota reconhecida, novo ponto em mapa e informação para expedições |

Para o primeiro piloto, cada personagem assume uma função observável, como rastrear, extrair, vigiar ou transportar. Três marcas bastam para o fechamento: **lote confirmado**, **integridade/conservação** e **evidência da cena**. Falhar no obstáculo não precisa apagar o que já foi coletado. A mesa pode reduzir a quantidade, perder qualidade ou exigir escolta no retorno conforme o risco registrado. Usar as fichas de ofícios para equipamento, porções, custo de expedição e grupo mínimo. Não criar rolagem extra para uma tarefa sem obstáculo.

## Ryous, feitos e venda local

| Rank local do contrato | E | D | C | B | A | S |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Piso por grupo, em ryous | 1.000 | 5.000 | 30.000 | 80.000 | 150.000 | ? |

O piso paga a missão concluída. Acumula **+10% do piso por feito confirmado**, até +30%: entrega íntegra, descoberta documentada e rota segura estabelecida. Usar o rank disponível na área para o contrato e a dificuldade efetivamente enfrentada. Pagamento é do grupo e a divisão é definida na abertura.

A **venda local** começa da cotação de cada lote. O simulador soma **+10%** por conservação comprovada e **+15%** por demanda local confirmada, com bônus máximo de +25%. Um contrato B com dois feitos rende **96.000 ryous** ao grupo no piloto. Um lote cotado em 1.200 com ambos os bônus rende **1.500 ryous** à parte. A confirmação cabe à mesa.

Itens de D a A têm como referência 115% da média da faixa de pagamento do rank. Os básicos E ficam entre **1.000 e 2.500 ryous**, com **40 por item** na loja. O estoque desses básicos e a seleção do carrossel são renovados a cada **72 horas**. O preço S permanece **?**.

## Encontros para as 22 regiões

A roleta usa a lista de regiões e os ranks de coleta da Wiki. Mar do Norte e Mar do Sul ainda não tinham faixas no catálogo, então o piloto usa, respectivamente, C–B e B–A. O esconderijo é um ponto narrativo perto do recurso indicado. Ele ainda não ganha coordenadas permanentes no mapa.

| Região | Exemplo de encontro | Recursos ou ponto próximo |
| --- | --- | --- |
| Floresta do Fogo | Bandidos da Casca | Raízes da Terra Antiga ou Pico Rubro de Karyū |
| Ilhas Vulcânicas | Saqueadores da Cinza | Cratera Fumegante |
| Ilhas Rubras | Contrabandistas das Velas Rubras | Costa e pontos de desembarque |
| Pântanos das Marés | Assaltantes da Névoa | Mina da Névoa Silenciosa |
| Cascatas do Oeste | Salteadores da Cascata | Margens e passagem pela cascata |
| Mar do Redemoinho | Corsários do Redemoinho | Olho do Redemoinho |
| Mar do Norte | Corsários do Norte | Área de pesca oceânica |
| Mar do Sul | Contrabandistas do Sul | Área de pesca oceânica |
| Deserto dos Ventos | Bandidos da Duna | Mina Duna Cantante ou Abismo da Cobra de Vidro |
| Tundra dos Ventos Gelados | Caçadores da Geada | Geleira da Aurora |
| Picos do Oeste | Saqueadores do Pico | Mina do Pico Quebrado ou Fenda Tonante |
| Cordilheira Nevada | Renegados da Neve | Covil da Tempestade Antiga ou Poço de Dragão dos Trovões |
| Planalto Central | Bandidos de Kitaishi | Labirinto de Kitaishi |
| Penhascos do Oeste | Salteadores da Falésia | Sala dos Gigantes Adormecidos |
| Ilha Rochosa do Sul | Corsários da Pedreira | Núcleo de Terra Negra |
| Campos dos Rios | Bandidos do Vau | Caminho das Rochas Foscas |
| Ilha das Cerejeiras | Renegados das Pétalas | Santuário das Pétalas Eternas |
| Refúgio do Degelo | Foragidos do Degelo | Covas Geladas do Degelo |
| Estreito dos Renegados | Contrabandistas da Estufa | Estufa dos Renegados |
| Vale dos Foragidos | Batedores do Charco | Charco dos Foragidos |
| Savana dos Sem-Clã | Saqueadores da Caravana | Mercado de Ervas Proibidas |
| Ilhotas dos Contrabandistas | Guardas da Doca | Doca dos Venenos |

Sortear de 1 até 5 adversários por jogador, com limite total de 30. O primeiro tem o rank selecionado. Num encontro misto, os demais podem vir do rank imediatamente menor. A conta aguarda 10 minutos entre sorteios. Os papéis são Batedor, Guardião, Conjurador e Combatente. Cada ficha mostra oito atributos, HP, CH, VIG, TEC, deslocamento, guarda, ataque, custo e equipamento narrativo. As projeções dos NPCs são ações próprias do piloto.

**Fichas automáticas só de E a B.** Missões A e S continuam no catálogo de recompensas e exigem composição de encontro pela mesa. Em áreas exclusivamente A/S, a roleta indica esse limite. Um contrato B pode ter um chefe preparado em uma segunda cena, com custo e recompensa próprios após o balanceamento.

## Nível e HP por rank

A referência S usa **nível 80**. Os demais centros e intervalos são propostas para NPCs e contratos. O nível informado pela ficha não muda porque ela entrou em um grupo de rank diferente.

As três fichas conhecidas do nível 25 têm **111, 258 e 405 HP**, média **258**. Elas representam Nami, Maykon e Sora. São três builds de teste, sem pretensão de representar a média da base de jogadores. Nelas, FOR + CON consome **37, 86 e 135** dos 292 pontos. Projetamos orçamentos baixo, médio e alto reservando aproximadamente **13%, 29,45% e 46%** para FOR + CON, arredondando a soma dos atributos antes de multiplicar por 3. O piso e teto teóricos do HP a um dado nível são 0 e três vezes o orçamento de atributos. A tabela usa faixas de build para combate.

| Rank | Níveis | Nível de referência | HP baixo | HP médio | HP alto |
| --- | --- | ---: | ---: | ---: | ---: |
| E | 1–5 | 5 | 51 | 117 | 183 |
| D | 6–20 | 15 | 84 | 186 | 294 |
| C | 21–35 | 30 | 129 | 294 | 459 |
| B | 36–50 | 45 | 177 | 399 | 624 |
| A | 53–71 | 62 | 228 | 519 | 810 |
| S | 72–88 | 80 | 285 | 648 | 1.011 |

Na roleta, o nível de cada NPC é sorteado dentro da faixa do seu rank. O NPC usa 100 + 8 × (nível − 1) pontos, distribuídos conforme o papel, com variação de até 20% no peso de cada atributo. O dano base de cada golpe é sorteado entre baixo, padrão e alto do rank. Um conjurador tem menos HP e mais CH. Um guardião investe em FOR e CON.

## Dano, defesa e bônus de atributo

| Rank | Jutsu baixo / padrão / alto | Físico leve / padrão / pesado | Guarda parcial base | HP de barreira padrão | CH padrão |
| --- | --- | --- | ---: | ---: | ---: |
| E | 10 / 10 / 15 | 10 / 10 / 15 | 5 | 20 | 8 |
| D | 15 / 20 / 25 | 15 / 20 / 25 | 10 | 30 | 16 |
| C | 30 / 40 / 50 | 25 / 35 / 45 | 10 | 45 | 24 |
| B | 40 / 60 / 80 | 35 / 50 / 65 | 20 | 60 | 40 |
| A | 65 / 90 / 110 | 50 / 70 / 90 | 25 | 90 | 64 |
| S | 95 / 130 / 165 | 65 / 95 / 120 | 35 | 135 | 112 |

- **Jutsu:** para um acerto pleno, base da técnica **+ 2 × modificador de POT**. CTR governa precisão ou sustentação conforme o Jutsu. Depois do multiplicador elemental, arredonde o dano ao múltiplo de cinco mais próximo, com piso de 5 se a técnica causa dano. Como comparativo, teste área com o dano baixo do rank e controle sem dano inicial.
- **Físico:** base do golpe **+ 2 × modificador de FOR**, com o mesmo arredondamento e piso. AGI governa contato e tempo. Armas e golpes que usem outro atributo precisam declarar isso na ficha. O soco dos NPCs é adjacente e gasta 3 VIG.
- **Guarda:** numa defesa válida, reduza dano pelo valor de guarda **+ modificador de FOR**, arredondado para o múltiplo de cinco mais próximo. Aplique o teto de **50% do dano recebido**, arredondado para baixo em múltiplos de cinco, e depois a redução mínima de **1 HP** se havia dano. CON entra quando o efeito exigir suportar ferimento, fadiga ou pressão. CON também aumenta HP e VIG.
- **Barreira:** o HP da tabela é a integridade absorvível da barreira, consumida pelos golpes que ela intercepta. Testar **+ modificador de CTR** só na variante de manutenção ativa. Definir cobertura, janela e o destino do dano excedente na ficha de cada barreira.
- **Equipamentos:** a vitrine anterior usa ATK/DEF em outra escala. A armadura E com DEF 50 ou uma arma E com ATK 50 não deve somar 50 ao HP deste piloto sem uma conversão validada.

A roda elemental proposta é **Fogo → Vento → Raio → Terra → Água → Fogo**. Uma ação efetiva recebe ×1,5 e uma desfavorável ×0,5. As ligações da imagem indicam combinações e as naturezas compostas aguardam relações próprias. A ficha apresenta uma simulação de disputas com dois d20 e empate para a defesa, como opção de teste.

### Validação de dano

Na faixa C, 40 de dano exige **4 / 8 / 12** acertos plenos contra HP baixo, médio e alto. O golpe físico de 35 exige **4 / 9 / 14**. Na S, com 130 de dano, são **3 / 5 / 8**. Isso mede pressão em HP sem guarda, movimento ou consumo de recursos. Comparar o mesmo cenário com guarda válida, defesa indisponível, barreira, técnica em área e combate físico. Medir HP restante, CH/VIG por ação, número de respostas e tempo até a derrota. Repetir com FOR e POT em patamares diferentes antes de fechar o balanceamento.

## Estado da entrega

- Interface local de roleta, fichas E–B, controle manual de rodada e HP/CH/VIG durante a cena, parâmetros de missão e simulador de venda. O estado da cena fica aberto naquela aba e não é gravado.
- Interface de leitura do inventário existente e movimentação do estoque coletivo. As regras novas precisam estar ativas no ambiente em que a página for usada.
- As regras compilaram no dry run do Firebase. No emulador, membros puderam consultar e adicionar, vice pôde debitar e visitantes foram recusados. Os testes também cobriram o intervalo de 10 minutos, compras atômicas, limite de estoque, faixa de preço e ciclo da loja.
- Pendentes de implementação: execução automática de receita e reserva, transferências entre estoques, distribuição e consumo de bento por viajante, abertura e aprovação oficial de missões, pagamento e venda automática.

Referências do projeto: [Caça, pesca, bentos e ofícios](bentos-caca-pesca-oficios.md), [Custos por rank](custos_chakra_vigor_por_rank.md), [Duelo de Sora e Nami](duelo-escrito-nivel-25-sora-nami.md) e [Ficha de referência de Maykon](ficha-teste-nivel-25-maykon-juugo.md).
