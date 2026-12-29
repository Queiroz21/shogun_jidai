const lotePerksRevisado = [
  {
    "id": "arredar-projeteis",
    "name": "Arredar Projéteis",
    "branch": "Físico",
    "req": "Punhos de Chakra: Aparar 2",
    "effects": [
      "Por 5 CH, use a resposta para desviar um projétil físico leve visível ao alcance da mão.",
      "Escolha o lado seguro do desvio.",
      "+1 TEC para conduzir esse projétil.",
      "Por 8 CH, pode proteger um aliado adjacente se a trajetória atravessar seu alcance, com a mesma resposta.",
      "Em vitória por 2 ou mais, pode devolver um projétil leve pela linha de origem, com defesa para quem estiver nela."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Estágio 4, TEC +4 supera +3; despende 8 CH e uma resposta para cobrir aliado adjacente.",
      "A trajetória passa fora do alcance das mãos; o aliado precisa de outra defesa e a perk não intercepta."
    ]
  },
  {
    "id": "rebatimento-pesado",
    "name": "Rebatimento Pesado",
    "branch": "Físico",
    "req": "Arredar Projéteis 3",
    "effects": [
      "Por 8 CH, rebata projétil físico médio com FOR contra o impacto da ficha.",
      "Defina um lado livre.",
      "+1 FOR para suportar o impacto.",
      "Por 12 CH, aceite um pesado se suas mãos estiverem protegidas.",
      "+2 FOR total contra pesados e, em vitória por 2 ou mais, escolha a direção compatível. Projéteis grandes continuam fora."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "FOR +4 supera impacto +3 de projétil pesado por 12 CH; desvia, com margem 1.",
      "Contra impacto +2, margem 2 autoriza orientar a saída livre; projétil grande continua inelegível."
    ]
  },
  {
    "id": "rebatimento-de-ninjutsu",
    "name": "Rebatimento de Ninjutsu",
    "branch": "Físico",
    "req": "Rebatimento Pesado 4",
    "effects": [
      "Desvie um projétil contundente redirecionável até D com TEC contra POT.",
      "Libere C e +1 TEC.",
      "Libere B, mantendo +1 TEC.",
      "+2 TEC total e escolha um corredor lateral em vitória por 2 ou mais.",
      "Mantém +2 e permite devolução pela trajetória de origem em vitória por 2 ou mais, se o Jutsu permitir. Use o CH padrão do Rank. Exclui perfuração, corte, área, feixe sustentado e explosão acionada."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Bola B redirecionável, proteção térmica ativa, TEC +5 contra POT +4; 40 CH desviam.",
      "Contra POT +3 a margem é 2 e permite devolver no estágio 5, se a ficha autorizar; explosão acionada permanece fora."
    ]
  },
  {
    "id": "precisao-heroica",
    "name": "Precisão Heroica",
    "branch": "Físico",
    "req": "Lâmina Longa 3",
    "effects": [
      "Gaste uma ação sem atacar para declarar uma abertura visível.",
      "Em PER contra TEC quando contestada, confirme se a abertura é real.",
      "No próximo turno, pode usar um golpe compatível para atingir uma tira exposta ou disputar um desarme, +1 TEC no ataque preparado.",
      "Mova-se normalmente sem perder a mira se a abertura e a linha permanecerem.",
      "Observe duas aberturas, escolha uma no ataque, +2 TEC total."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Após uma ação de leitura, a tira segue exposta e o ataque preparado +3 supera defesa +2.",
      "O defensor cobre a tira antes do golpe; a preparação perde a abertura e resta o ataque normal."
    ]
  },
  {
    "id": "divisor-de-chakra",
    "name": "Divisor de Chakra",
    "branch": "Físico",
    "req": "Precisão Heroica 4 e Fluxo de Chakra 3",
    "effects": [
      "Revista a lâmina média ou longa e corte um projétil elemental divisível até E, +0 TEC.",
      "Até D, +1 TEC.",
      "Até C, +1 TEC, com escolha da dispersão lateral em vitória por 2 ou mais.",
      "Até B, +2 TEC.",
      "Até A, +2 TEC, podendo extinguir em vitória por 2 ou mais se a ficha admitir. Custo pelo Rank cortado."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Rank B divisível, TEC +3 mais 2 supera CTR +4; a resposta custa 40 CH.",
      "Explosão em área não é projétil divisível, mesmo com lâmina revestida e saldo suficiente."
    ]
  },
  {
    "id": "aparo-veloz",
    "name": "Aparo Veloz",
    "branch": "Físico",
    "req": "Lâmina Pequena 3",
    "effects": [
      "Uma lâmina pequena e leve apara um projétil físico leve.",
      "A mesma resposta tenta aparar dois projéteis disparados juntos pela mesma ação, com disputa separada.",
      "+1 AGI apenas se a janela para erguer a lâmina for disputada.",
      "Escolha a ordem dos dois quando chegam juntos.",
      "Pode tentar aparar três projéteis leves disparados juntos pela mesma ação."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Três leves lançados juntos; aparo +3 contra +2, +4 e +2 resolve dois desvios.",
      "Três ataques separados exigem respostas distintas; a primeira resposta não cobre os outros dois."
    ]
  },
  {
    "id": "lamina-desonesta",
    "name": "Lâmina Desonesta",
    "branch": "Físico",
    "req": "Lâmina Pequena 3",
    "effects": [
      "Declare na cena a posição disfarçada da lâmina. TEC contra PER se houver disputa.",
      "Saque durante a ação em que pretende usar a arma.",
      "Em finta bem-sucedida, o alvo escolhe a resposta com a informação que percebeu; mantém suas defesas válidas.",
      "Troque a linha aparente de ataque ou aparo com mão livre, dentro da mesma disputa.",
      "Uma vez por cena contra o mesmo alvo, reabra a finta após mudança real de mão, posição ou cobertura."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Troca narrada, TEC +3 contra PER +2; o alvo não identifica a troca antes de reagir.",
      "Visão ativa com PER +4 e linha válida percebe a troca; leitura da postagem não ativa o dōjutsu."
    ]
  },
  {
    "id": "cortar-tendoes",
    "name": "Cortar Tendões",
    "branch": "Físico",
    "req": "Lâmina Desonesta 4",
    "effects": [
      "Ataque localizado com lâmina leve em membro exposto. No acerto pleno, braço −1 na próxima disputa de empunhadura ou perna −1 no próximo confronto de corrida.",
      "Em margem de 2 ou mais, mantenha a limitação até o fim do próximo turno.",
      "Escolha braço −2 na disputa de empunhadura ou perna −2 no confronto de corrida, no acerto pleno.",
      "Se escolher perna, pode trocar a penalidade por −1 casa no próximo deslocamento normal, mínimo 1.",
      "Em margem de 2 ou mais, a penalidade 2 dura até o fim do próximo turno; para braço, a vítima pode gastar uma ação para trocar a empunhadura e seguir com o membro livre."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Contra Ryūga hipotético, TEC +4 vence defesa +3; estágio 4 reduz uma casa se o efeito for compatível.",
      "Contra Uchiha com leitura ativa e defesa +5 no piloto, o ataque falha; o clã não dá imunidade automática."
    ]
  },
  {
    "id": "estocada-rapida",
    "name": "Estocada Rápida",
    "branch": "Físico",
    "req": "Estocada de Perfuração 2",
    "effects": [
      "Dois movimentos de ponta na mesma ação, com um ataque e um resultado de dano.",
      "O primeiro movimento testa a guarda e o segundo pode escolher linha alta ou baixa antes de rolar.",
      "Reduza em 1 a penalidade de velocidade da arma, até zero.",
      "Após uma finta bem-sucedida prevista pela técnica, o adversário deve reagir à linha final sem refazer a declaração da primeira resposta.",
      "Se a ficha já autorizar dois acertos, distribua a sequência entre duas linhas disponíveis e preserve o teto de dano da técnica."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Muda da ameaça alta à linha baixa; TEC +3 supera defesa +2 e resolve um dano.",
      "Finta sem abertura útil não permite repetir o ataque na mesma ação."
    ]
  },
  {
    "id": "ignorar-armadura",
    "name": "Ignorar Armadura",
    "branch": "Físico",
    "req": "Estocada Rápida 3",
    "effects": [
      "Leia uma junta ou tira exposta.",
      "Ataque essa abertura no alcance da ponta.",
      "Em acerto pleno, reduza em 5 a proteção da peça naquele golpe.",
      "Pode gastar a ação só nas fixações expostas, disputando TEC contra a defesa da peça; em vitória, afrouxe-a.",
      "Em margem de 2 ou mais nessa ação, solte a peça se ainda acessível, sem dano ao personagem."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Estágio 3, abertura exposta, acerto pleno reduz 5 de proteção daquele golpe.",
      "Estágio 5, ação nas tiras com margem 2 solta a peça elegível, sem dano ao personagem."
    ]
  },
  {
    "id": "ponto-vital-patife",
    "name": "Ponto Vital — Patife",
    "branch": "Físico",
    "req": "Ignorar Armadura 3",
    "effects": [
      "Em acerto pleno numa abertura real, use o Sangramento autorizado pela fonte e registre a ferida superficial.",
      "Pode explorar abertura criada por um aliado.",
      "Em acerto pleno e com acesso ao foco profundo, registre a profundidade para o tratamento; use os mesmos acúmulos da fonte.",
      "Escolha uma segunda abertura elegível antes do ataque se a primeira estiver coberta.",
      "Só recuperar a guarda não remove Sangramento. Aplique o tratamento ou a contenção conforme sua ficha."
    ],
    "rules": "Uso: arma de ponta afiada. Use uma única fonte de Sangramento por ação, se a arma ou técnica autorizar. Arma em acerto pleno dá 1 acúmulo. Técnica E/D dá 1, C/B dá 2 e A/S dá 3. Em raspão, arma dá zero e técnica dá no máximo 1 pela regra geral, sem disparar o efeito desta perk de acerto pleno. Teto de 5, pulso de 2 HP por acúmulo e queda de 1 acúmulo ao fim do turno.",
    "tests": [
      "Técnica C elegível em acerto pleno aplica 2 acúmulos. Sem acúmulos prévios, pulsa 4 HP e cai para 1 acúmulo.",
      "Tratamento compatível pode intervir antes do pulso; ferida profunda segue a ficha médica correspondente."
    ]
  },
  {
    "id": "fenix-assassino",
    "name": "Fênix Assassino",
    "branch": "Físico",
    "req": "Ponto Vital — Patife 4",
    "effects": [
      "Abra mão da guarda até o próximo turno e concentre a sequência em duas aberturas do mesmo alvo; um único ataque.",
      "Em acerto pleno, escolha qual abertura recebe o sangramento.",
      "Em acerto pleno, mantenha a quantidade de acúmulos da fonte e registre um único foco mecânico.",
      "Pode mudar a linha após um passo, antes da defesa ser resolvida.",
      "Uma vez por cena, se as duas aberturas existirem, descreva ambas e escolha um único foco para tratamento."
    ],
    "rules": "Use uma única fonte de Sangramento por ação, se a arma ou técnica autorizar. Arma em acerto pleno dá 1 acúmulo. Técnica E/D dá 1, C/B dá 2 e A/S dá 3. Em raspão, arma dá zero e técnica dá no máximo 1 pela regra geral, sem disparar o efeito desta perk de acerto pleno. Teto de 5, pulso de 2 HP por acúmulo e queda de 1 acúmulo ao fim do turno.",
    "tests": [
      "Técnica C elegível soma 2 a 2 acúmulos prévios. O pulso causa 8 HP e sobra 3 acúmulos.",
      "Golpe de arma em raspão aplica zero acúmulos; a guarda sacrificada continua indisponível."
    ]
  },
  {
    "id": "ponto-vital-monge",
    "name": "Ponto Vital — Monge",
    "branch": "Físico",
    "req": "Ignorar Armadura 3",
    "effects": [
      "Em acerto pleno contra alvo exposto, −1 AGI no próximo confronto de reposicionamento até o fim do próximo turno do alvo.",
      "Pode usar abertura de projeção ou aparo aliado.",
      "Em margem de 2 ou mais, escolha −2 AGI nesse confronto ou reduza em uma casa o próximo movimento, mínimo uma casa.",
      "Pode escolher empurrão curto se a ficha autorizar.",
      "Em acerto pleno, se aplicar penalidade no confronto de reposicionamento, ela pode afetar até dois confrontos pertinentes dentro da mesma janela. Contusão não gera sangramento por si."
    ],
    "rules": "Uso: arma contundente. Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Ponta contundente e margem 2; escolha −2 AGI no reposicionamento ou uma casa a menos.",
      "Sem abertura válida, a perk não gera a penalidade; este efeito não causa sangramento."
    ]
  },
  {
    "id": "espancamento-disciplinar",
    "name": "Espancamento Disciplinar",
    "branch": "Físico",
    "req": "Ponto Vital — Monge 4",
    "effects": [
      "Renuncie à guarda até o próximo turno e pressione um alvo já desequilibrado.",
      "Em acerto pleno, imponha −2 AGI no próximo confronto de reposicionamento até o fim do próximo turno do alvo.",
      "Em margem de 2 ou mais, após a defesa do golpe, permita confronto de CON do alvo contra a pressão da técnica para evitar ficar cambaleante até o próximo turno.",
      "Cambaleante escolhe gastar uma ação para se recompor ou usar apenas movimento leve naquele turno.",
      "Um alvo já cambaleante pode ser nocauteado apenas se a ficha da técnica autorizar e ele perder novo confronto de CON; vitória mantém o alvo consciente."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Pressão +3 supera CON +2 após acerto por margem 2; alvo cambaleia.",
      "CON +4 supera a oposição; o alvo conserva a condição e o atacante continua sem guarda."
    ]
  },
  {
    "id": "esmaga-elmos",
    "name": "Esmaga Elmos",
    "branch": "Físico",
    "req": "Cacetada 3",
    "effects": [
      "Golpe contundente de haste pesada para pressionar escudo ou postura, com −2 TEC para o atacante na disputa de acerto desta manobra.",
      "A penalidade do atacante cai para −1 TEC.",
      "+1 FOR total no confronto de pressão.",
      "Em acerto pleno, escolha −1 FOR na próxima resistência a empuxo até o fim do próximo turno do alvo, ou pressione o escudo com o desgaste do próprio impacto.",
      "Zere a penalidade de precisão e suba para +2 FOR total; mantenha o efeito do estágio 4."
    ],
    "rules": "Registre uma única faixa de desgaste por impacto. Quando quebra e arma pesada coincidirem, use a maior faixa aplicável (2 marcas nesse exemplo). Use a DEF restante conforme o contador de desgaste.",
    "tests": [
      "Estágio 5, TEC base +3 sem penalidade e FOR +2 mais 2 supera resistência +3.",
      "Estágio 1, −2 TEC deixa o atacante em +1 contra defesa +2; não aplica desvantagem ao defensor."
    ]
  },
  {
    "id": "arremessando",
    "name": "Arremessando",
    "branch": "Físico",
    "req": "Esmaga Elmos 3",
    "effects": [
      "Em acerto pleno, use FOR contra a resistência indicada pelo efeito para deslocar uma casa.",
      "Escolha direção fisicamente disponível.",
      "Duas casas em margem de 2 ou mais.",
      "Até três casas nessa margem, se a ficha permitir.",
      "Controle onde o alvo para até esse limite. Pare antes de obstáculo; a perk não cria dano de colisão."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "FOR +4 contra +2, estágio 3; duas casas livres permitem o empuxo.",
      "Parede na segunda casa limita a trajetória, sem inventar dano de colisão."
    ]
  },
  {
    "id": "demolidor-de-montanhas",
    "name": "Demolidor de Montanhas",
    "branch": "Físico",
    "req": "Arremessando 4",
    "effects": [
      "Por 10 CH, faça um impacto localizado. Use FOR em golpe físico ou POT canalizada contra o HP da seção de barreira ou estrutura.",
      "Em vitória, comprometa a seção atingida em 5 de integridade além do dano estrutural previsto.",
      "Por 15 CH, espalhe a vibração por uma casa adjacente conectada; sustentação só é contestada se a ficha prever interrupção.",
      "Por 20 CH, chegue a duas casas conectadas, com um confronto de equilíbrio por alvo afetado.",
      "Em margem de 2 ou mais frente à integridade, ameace duas seções contíguas; abra passagem apenas se a integridade delas chegar a zero."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado. A integridade aqui é o HP de uma seção de barreira ou estrutura. Contra equipamento, siga a trilha de marcas; o bônus de 5 se aplica só a HP estrutural.",
    "tests": [
      "POT +4 supera resistência +3 por 15 CH; vibração alcança uma casa conectada.",
      "Superfície desconectada não transmite a vibração; uma seção intacta não vira passagem."
    ]
  },
  {
    "id": "rebatendo",
    "name": "Rebatendo",
    "branch": "Físico",
    "req": "Esmaga Elmos 4",
    "effects": [
      "Use a haste contundente pesada para desviar projétil de Chakra até D: FOR da manobra contra POT do projétil, custo 16 CH.",
      "Escolha setor lateral livre.",
      "Até C por 24 CH.",
      "Em margem de 2 ou mais, escolha uma casa válida na trajetória restante.",
      "Até B por 40 CH. Desvia, sem converter o Jutsu em golpe próprio."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Haste pesada revestida, FOR +4 contra POT +3 de Rank B; 40 CH e desvio lateral.",
      "Margem 1 não permite guiar a uma casa exata; sem haste revestida, a resposta é inelegível."
    ]
  },
  {
    "id": "rompe-armaduras",
    "name": "Rompe Armaduras",
    "branch": "Físico",
    "req": "Cacetada 3",
    "effects": [
      "Crave a haste pesada cortante em peça ou escudo exposto, com −2 na velocidade da manobra.",
      "Penalidade cai para −1.",
      "Em acerto pleno contra peça exposta, aplique a faixa de quebra de 2 marcas se ela for a maior do impacto.",
      "Em margem de 2 ou mais, ganhe opção de manter a peça presa até o oponente se soltar ou você liberar a arma.",
      "Zere a penalidade; em margem de 2 ou mais, comprometa a fixação exposta se a ficha da peça autorizar."
    ],
    "rules": "Registre uma única faixa de desgaste por impacto. Quando quebra e arma pesada coincidirem, use a maior faixa aplicável (2 marcas nesse exemplo). Use a DEF restante conforme o contador de desgaste.",
    "tests": [
      "Arma pesada e quebra coincidem e produzem 2 marcas uma única vez.",
      "Com 2 marcas, a DEF da armadura cai à metade; com 4, vai a zero."
    ]
  },
  {
    "id": "cortar-e-talhar",
    "name": "Cortar e Talhar",
    "branch": "Físico",
    "req": "Rompe Armaduras 3",
    "effects": [
      "Abra mão da guarda até o próprio turno seguinte para tirar 1 ponto de penalidade de velocidade da haste.",
      "Tire até 2, sem bônus acima do normal.",
      "Encadeie corte e talho na mesma ação com uma defesa e um total de dano.",
      "Em acerto pleno, escolha pressionar a peça ou a posição usando efeito autorizado da ficha.",
      "Se a técnica já admitir dois alvos, divida a sequência entre eles, mantendo teto de golpes e dano."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Renuncia à guarda, estágio 2 anula penalidade de velocidade −2; um acerto e um dano.",
      "Um segundo alvo fica fora se a técnica base só admitir um, mesmo com arco aberto."
    ]
  },
  {
    "id": "senhor-da-colina",
    "name": "Senhor da Colina",
    "branch": "Físico",
    "req": "Cortar e Talhar 4",
    "effects": [
      "Arremesse a haste cortante pelo alcance normal.",
      "Por 8 CH, arme retorno à mão livre no início do próximo turno se a trajetória estiver livre.",
      "Pague +4 CH por casa adicional, até duas casas, com −1 na precisão por casa extra.",
      "Mitigue em 1 essa penalidade por preparo da linha.",
      "Em acerto pleno do arremesso, +5 de impacto autorizado; no retorno a arma só volta, sem acertar de novo automaticamente."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Duas casas extras e retorno custam 16 CH; trajetória livre devolve arma no turno seguinte.",
      "Interposição física na volta impede recepção e não cria um segundo ataque."
    ]
  },
  {
    "id": "aparar-com-haste",
    "name": "Aparar com Haste",
    "branch": "Físico",
    "req": "Impulso Circular 2",
    "effects": [
      "Gire haste leve para tirar um projétil leve da linha.",
      "Cubra a lateral se houver espaço de giro.",
      "Tente dois projéteis leves disparados juntos pela mesma ação.",
      "Proteja aliado adjacente cuja linha cruze o giro, consumindo a mesma resposta.",
      "Escolha dois leves ou um médio compatível."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Haste leve e espaço de giro; +3 contra +2 e +4 desvia só o primeiro projétil.",
      "Parede impede a cobertura lateral; a mesma resposta não cobre ângulo indisponível."
    ]
  },
  {
    "id": "destreza-rotacional",
    "name": "Destreza Rotacional",
    "branch": "Físico",
    "req": "Impulso Circular 2",
    "effects": [
      "Troque a mão de apoio dentro da manobra, sem bônus.",
      "Escolha de que lado a ponta passa, dentro do alcance normal.",
      "Em ataque de impulso, +1 FOR para disputar empuxo autorizado, nunca por trocar de mão.",
      "Reconduza a ponta para o outro lado após movimento normal.",
      "Em margem de 2 ou mais na disputa de empuxo, ganhe uma casa se o golpe permitir."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Troca de mãos sem bônus; impulso elegível usa FOR +2 mais 1 contra +2.",
      "Sem empuxo na ficha do golpe, a troca não acrescenta FOR nem TEC ao ataque."
    ]
  },
  {
    "id": "manobras-de-apoio",
    "name": "Manobras de Apoio",
    "branch": "Físico",
    "req": "Destreza Rotacional 3",
    "effects": [
      "Use haste leve para transpor obstáculo com apoio físico disponível.",
      "Levante apoiado dentro do movimento normal.",
      "+1 AGI na esquiva apoiada, se a janela permitir a manobra.",
      "Trate uma casa de terreno difícil como normal no próprio turno se houver apoio.",
      "Escolha esquiva apoiada ou +1 FOR no ataque apoiado que pressione postura, sem usar os dois no mesmo confronto."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Apoio firme, AGI +2 mais 1 vence oposição +2 na esquiva elegível.",
      "Superfície cede antes da manobra; sem apoio firme, perde o bônus."
    ]
  },
  {
    "id": "discipulo-do-rei-macaco",
    "name": "Discípulo do Rei Macaco",
    "branch": "Físico",
    "req": "Manobras de Apoio 4",
    "effects": [
      "Encadeie apoio e troca de mão no mesmo movimento.",
      "Conserve a guarda durante essa transição se já estiver em guarda.",
      "+1 AGI na saída ou +1 FOR na pressão apoiada, conforme a ação.",
      "Uma vez por rodada, alterne entre a opção de saída e a de pressão antes de declarar a ação.",
      "Em acerto pleno, escolha +5 de dano ou reposicionamento de uma casa com movimento disponível, se a técnica admitir. A perk não cria acerto pleno."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Acerto pleno permite escolher +5 de dano ou uma casa com movimento disponível.",
      "Sem acerto pleno ou espaço livre, não há reposicionamento adicional por esse efeito."
    ]
  },
  {
    "id": "aparar-projeteis-com-armas",
    "name": "Aparar Projéteis com Armas",
    "branch": "Físico",
    "req": "Aparar com Armas 2",
    "effects": [
      "Uma arma adequada apara um leve.",
      "Arma pesada pode aparar com −2 no confronto de tempo se houver espaço.",
      "O prejuízo da pesada cai para −1.",
      "Apara um médio com arma compatível.",
      "Zere a penalidade da pesada em defesa preparada; opção de dois leves com arma leve."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Arma pesada em defesa preparada no estágio 5, +3 supera oposição +2.",
      "No estágio 2 a mesma arma fica +1 com a penalidade e perde."
    ]
  },
  {
    "id": "cortar-projeteis",
    "name": "Cortar Projéteis",
    "branch": "Físico",
    "req": "Aparar Projéteis com Armas 3",
    "effects": [
      "Corte projétil leve divisível com lâmina adequada.",
      "Declare para onde afastar fragmentos, se houver abertura.",
      "Corte um médio com lâmina média ou longa.",
      "Use a resposta para proteger aliado na linha do corte.",
      "Corte dois projéteis leves disparados juntos pela mesma ação, com disputas separadas."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "Projétil leve divisível e corredor livre; +3 supera +2 e dispersa fragmentos.",
      "Sem corredor seguro, não se declara proteção garantida para o aliado pela linha."
    ]
  },
  {
    "id": "duelo-de-desarme",
    "name": "Duelo de Desarme",
    "branch": "Físico",
    "req": "Aparar com Armas 3",
    "effects": [
      "Em alcance, dispute AGI contra AGI para aproveitar o momento da empunhadura aberta.",
      "Em vitória, desvie a ponta e abra a guarda para o próximo ataque compatível.",
      "Em margem de 2 ou mais, desloque a arma comum para casa livre adjacente.",
      "Em vez de soltar a arma, pode prendê-la até a próxima ação, com FOR contra FOR se houver disputa de retenção.",
      "Em vitória por 2 ou mais no desarme, escolha uma das duas casas livres válidas para a arma cair."
    ],
    "rules": "Uma ação para o ataque ou uma resposta para o aparo. A ficha da arma e da técnica define o alcance, as janelas, a compatibilidade e o efeito autorizado.",
    "tests": [
      "AGI +4 contra +2, margem 2; arma comum cai numa casa livre adjacente.",
      "Na variante de prender, FOR +2 perde para +3; não permanece retida."
    ]
  },
  {
    "id": "defensor",
    "name": "Defensor",
    "branch": "Físico",
    "req": "Guarda Básica 2",
    "effects": [
      "Use o escudo para guarda parcial física compatível. Exemplo: golpe E de 10, guarda válida de 5, passam 5 HP.",
      "Pode cobrir um aliado adjacente se alcançar a linha do golpe. Usa a sua resposta.",
      "+1 CON apenas no confronto separado para resistir ao impacto se o golpe admitir esse confronto.",
      "+5 à guarda parcial com escudo, respeitando o teto. Exemplo: físico C padrão de 35 contra guarda 10 + 5, passam 20 HP.",
      "Reoriente a guarda no seu turno sem outra ação, uma vez por turno. A próxima defesa ainda gasta uma resposta e protege um alvo."
    ],
    "rules": "ID mm_3915475325. Guarda Básica 2. Uma resposta e 0 CH adicional. Se Defesa Básica também valer, use o maior bônus das duas na mesma guarda. O aliado usa a própria DEF compatível.",
    "tests": [
      "Físico C de 35, guarda 10 mais 5; teto 15 e dano final 20 HP.",
      "Físico de 7, proteção teórica 9; o teto arredonda a zero e o piso reduz 1, passando 6 HP."
    ]
  },
  {
    "id": "barreira-de-aco",
    "name": "Barreira de Aço",
    "branch": "Físico",
    "req": "Defensor 3 e Fluxo de Chakra 2",
    "effects": [
      "8 · 20 HP · Jutsu E.",
      "16 · 30 HP · Jutsu D. Pode cobrir um aliado adjacente na linha.",
      "24 · 45 HP · Jutsu C.",
      "24 · 45 HP · Mantém C e soma +1 CTR no confronto.",
      "40 · 60 HP · Jutsu B, conserva +1 CTR."
    ],
    "rules": "ID mm_3915480239. Defensor 3 e Fluxo de Chakra 2. Pague o CH numa resposta contra Jutsu interceptável pela frente. CTR contra POT, salvo regra da ficha. Vitória coloca a barreira na linha. Empate conserva a defesa convencional se ela for válida; derrota falha. O custo é pago mesmo na falha. Se a barreira interceptar, calcule apenas dano menos capacidade, mínimo zero; não reaplique escudo ou guarda à mesma resposta. Ataque que contorna o escudo ou aparece por trás não é interceptável por esse efeito. A defesa não se estende a A e S. A barreira reduz o dano uma vez. Só avalie desgaste se o excedente efetivamente chegar à armadura e preencher a regra de desgaste.",
    "tests": [
      "CTR +4 vence POT +3; por 40 CH, capacidade 60 segura Jutsu B padrão de 60.",
      "Com o mesmo custo e vitória, B alto de 80 deixa 20 HP excedentes; guarda não reduz uma segunda vez."
    ]
  },
  {
    "id": "defesa-basica",
    "name": "Defesa Básica",
    "branch": "Físico",
    "req": "Reflexos de Combate 1",
    "effects": [
      "Uma vez por resposta, some 1 HP à mitigação da guarda parcial válida, dentro do teto conjunto da guarda.",
      "Uma vez por resposta, some 2 HP à mitigação da guarda parcial válida, dentro do teto conjunto da guarda.",
      "Uma vez por resposta, some 3 HP à mitigação da guarda parcial válida, dentro do teto conjunto da guarda.",
      "Uma vez por resposta, some 4 HP à mitigação da guarda parcial válida, dentro do teto conjunto da guarda.",
      "Uma vez por resposta, some 5 HP à mitigação da guarda parcial válida, dentro do teto conjunto da guarda."
    ],
    "rules": "Aplique o teto depois do bônus. O piso de 1 HP é da redução.",
    "tests": [
      "Físico 35, guarda 10 mais 5 e teto 15; passam 20 HP.",
      "Físico 10, guarda 5 mais 5; teto 5, passam 5 HP."
    ]
  },
  {
    "id": "mantendo-a-guarda",
    "name": "Mantendo a Guarda",
    "branch": "Físico",
    "req": "Defesa Básica 1",
    "effects": [
      "Ao fim do turno, use a ação disponível para reassumir a guarda.",
      "Pode reassumir após errar um golpe se houver apoio firme e ação disponível.",
      "Pode reassumir após resolver deslocamento forçado, com apoio firme e ação disponível.",
      "Pode reassumir após sair de agarrão, usando a ação disponível.",
      "Uma vez por turno, reassuma ao fim do reposicionamento voluntário válido, na própria ação de movimento."
    ],
    "rules": "Reassumir não devolve a resposta gasta nem se aplica retroativamente.",
    "tests": [
      "Estágio 3, deslocamento já resolvido, apoio firme e ação livre; reassume no fim do turno.",
      "Sem ação disponível no estágio 3, não reassume; o estágio 5 só aproveita reposicionamento voluntário válido."
    ]
  },
  {
    "id": "selamento-de-chakra",
    "name": "Selamento de Chakra",
    "branch": "Chakra · Essência Espacial",
    "req": "Selamento de Energias 3",
    "effects": [
      "5 CH · Grava uma reserva pequena em selo pessoal por contato.",
      "10 CH · Aumenta a reserva sem criar um segundo selo.",
      "15 CH · Permite retirada parcial, mantendo o restante no mesmo selo.",
      "20 CH · Permite esvaziar uma carga deteriorada sem reiniciar nem duplicar o saldo.",
      "25 CH · Registra uma condição pessoal simples, autorizada pelo selo, que permite escolher liberar a carga na próxima ação válida ao ocorrer."
    ],
    "rules": "Um selo pessoal, inclusive em pergaminho. Pague 5 CH de preparação mais a carga própria. Gravar e liberar usam ações separadas. O máximo da reserva vale. Estágio 3 pode sacar apenas o que cabe e guardar o restante. Chakra recebido ainda marcado não entra.",
    "tests": [
      "Com 40 CH, grava 15 e gasta 5 de preparação; fica com 20 na ficha e 15 no pergaminho.",
      "Máximo 60, saldo 52; retira 8 e deixa 7. Se o selo for destruído antes da retirada, perde a carga."
    ]
  },
  {
    "id": "selo-de-confinamento",
    "name": "Selo de Confinamento",
    "branch": "Chakra · Essência Espacial",
    "req": "Selamento de Chakra 3",
    "effects": [
      "10 · Identifica e isola por um turno um fluxo externo exposto, como uma alimentação de Chakra que passa pelo ponto selado.",
      "14 · Contém uma manifestação isolada por até dois turnos, se o selo seguir intacto.",
      "18 · Limita um canal de alimentação previamente identificado, como o fio que mantém um efeito em um objeto.",
      "22 · Uma vez por aplicação, +1 CTR para manter a contenção contra interferência contestável.",
      "26 · Contém até duas manifestações acessíveis no mesmo ponto, com confronto separado para cada uma."
    ],
    "rules": "Compra: Selamento de Chakra 3. Uma ação por contato ou gatilho escrito no Jutsu de selo. CTR contra CTR da fonte no piloto. Vitória contém a manifestação autorizada; empate não contém. O alvo pode romper o selo pelo procedimento da ficha. Não sela a reserva inteira, nem elimina um poder da ficha.",
    "tests": [
      "Estágio 5, CTR +3 vence canal +2 e perde para canal +4; contém só o primeiro por 26 CH.",
      "Estágio 4, +1 CTR vira +3 contra +2 na manutenção; rompimento do selo ainda pode restabelecer o canal."
    ]
  },
  {
    "id": "deteccao-de-perigo",
    "name": "Detecção de Perigo",
    "branch": "Chakra · Sentidos",
    "req": "Paladar Aguçado 2",
    "effects": [
      "Reconhece gosto estranho em amostra segura",
      "Compara com substância familiar",
      "Separa suspeita de deterioração e mistura conhecida",
      "Aponta qual evidência sustenta a suspeita",
      "Classifica lote como compatível, suspeito ou inconclusivo"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 INT para interpretar amostra segura suspeita; estágio 5 +2 com referência comparável. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "INT +2 mais 1 interpreta amostra segura contra dificuldade +2; classifica como suspeita.",
      "Sem referência e com amostra inconclusiva, a perk não certifica segurança ou toxina."
    ]
  },
  {
    "id": "termocepcao",
    "name": "Termocepção",
    "branch": "Chakra · Sentidos",
    "req": "Reflexos Táteis 2",
    "effects": [
      "Distingue frio e calor ao toque",
      "Lê variação na mesma superfície",
      "Estima direção num material contínuo",
      "Separa duas zonas com contrastes distintos",
      "Cruza dois pontos de contato para indicar região provável"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 PER para localizar contraste em superfície contínua; estágio 5 +2 com dois contatos válidos. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Dois contatos contínuos, PER +2 mais 2 supera dificuldade +3 e indica a região provável.",
      "Material isolante separa os pontos; falta caminho para a leitura proposta."
    ]
  },
  {
    "id": "paladar-universal",
    "name": "Paladar Universal",
    "branch": "Chakra · Sentidos",
    "req": "Detecção de Perigo 2",
    "effects": [
      "Compara referência familiar",
      "Distingue duas notas em amostra segura",
      "Identifica componente conhecido numa mistura",
      "Reconhece variação entre duas amostras",
      "Aponta componentes prováveis e registra o que ficou inconclusivo"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 INT para separar componente conhecido; estágio 5 +2 com duas amostras comparáveis. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Duas amostras seguras comparáveis, INT +2 mais 2 supera +3; encontra componente conhecido.",
      "Mistura sem referência permanece inconclusiva e exige análise independente."
    ]
  },
  {
    "id": "controle-de-retina",
    "name": "Controle de Retina",
    "branch": "Chakra · Sentidos",
    "req": "Precisão Visual 2",
    "effects": [
      "Retoma foco após brilho breve",
      "Readapta a visão à luz residual",
      "Reduz em 1 uma penalidade de adaptação, até zero",
      "Escolhe foco perto ou longe na readaptação",
      "Uma vez por cena conserva o foco ao mudar entre dois ambientes iluminados"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 mantém redução de penalidade de adaptação. Estágio 5 +1 ESP para conservar o foco numa transição de luz, em disputa de concentração sensorial. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Em transição de luz, ESP +2 mais 1 supera pressão +2 e preserva o foco uma vez.",
      "Escuridão total retira a referência; contra Genjutsu visual o bônus de foco não entra na resistência."
    ]
  },
  {
    "id": "audicao-discriminatoria",
    "name": "Audição Discriminatória",
    "branch": "Chakra · Sentidos",
    "req": "Reflexos Auditivos 2",
    "effects": [
      "Foca um som reconhecível",
      "Separa voz de fundo constante",
      "Mantém o foco ao mudar de posição",
      "Alterna entre duas fontes audíveis ao início do turno",
      "Reconstitui a ordem de até três sons que ouviu"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 2 +1 PER para separar uma fonte audível de fundo constante; estágio 5 +2 quando houver referências audíveis distintas. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Voz separável de ruído constante, PER +2 mais 1 supera +2 e isola a fonte.",
      "Som completamente abafado continua inacessível mesmo no estágio 5."
    ]
  },
  {
    "id": "faro-animal",
    "name": "Faro Animal",
    "branch": "Chakra · Sentidos",
    "req": "Detecção por Odor 2",
    "effects": [
      "Memoriza referência presente",
      "Reconhece a referência em outra observação da cena",
      "Separa o rastro conhecido de um odor concorrente",
      "Cruza duas leituras para indicar direção provável",
      "Reconhece retomada por nova amostra, mesmo após interrupção"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 INT para comparar com uma assinatura de odor registrada; estágio 5 +2 quando uma nova amostra sustentar a retomada. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Amostra nova após interrupção, INT +2 mais 2 supera +3 e compara ao odor registrado.",
      "Sem amostra ou odor remanescente, não identifica quem passou."
    ]
  },
  {
    "id": "deteccao-por-odor",
    "name": "Detecção por Odor",
    "branch": "Chakra · Sentidos",
    "req": "Olfato Aguçado 2",
    "effects": [
      "Nota presença de odor conhecido",
      "Indica direção ampla",
      "Distingue passagem recente de acúmulo antigo",
      "Separa duas fontes percebidas numa mistura",
      "Confirma rumo provável comparando dois pontos acessíveis"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 2 +1 PER para seguir odor conhecido; estágio 5 +2 ao cruzar dois pontos acessíveis. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Dois pontos acessíveis, PER +2 mais 2 supera +3 e indica rumo provável.",
      "Água corrente apagou o rastro; o bônus não recupera o estímulo."
    ]
  },
  {
    "id": "precisao-visual",
    "name": "Precisão Visual",
    "branch": "Chakra · Sentidos",
    "req": "Visão Aguçada 2",
    "effects": [
      "Fixa um detalhe visível",
      "Distingue movimento real de ruído do cenário",
      "Compara mudanças de posição e abre Olhos de Águia",
      "Mantém foco em referência durante deslocamento normal",
      "Cruza duas observações e indica trajetória provável"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 PER para discernir movimento observável; estágio 5 +2 ao cruzar duas observações válidas. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Duas observações válidas, PER +2 mais 2 supera +3 e estima a direção.",
      "Parede bloqueia a segunda observação; não confirma a trajetória depois da cobertura."
    ]
  },
  {
    "id": "reflexos-auditivos",
    "name": "Reflexos Auditivos",
    "branch": "Chakra · Sentidos",
    "req": "Audição Aguçada 2",
    "effects": [
      "Reconhece um ruído súbito acessível",
      "Identifica qual setor merece atenção",
      "Usa uma resposta existente quando o som for gatilho válido",
      "Distingue ruído direto de eco reconhecível",
      "Em evento com sons simultâneos, escolhe qual gatilho real responder"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 PER para identificar qual som é gatilho válido antes de responder; estágio 5 permite escolher o gatilho em meio a sons simultâneos, mantendo +1 na leitura. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "PER +2 mais 1 supera +2 e identifica o gatilho audível; usa resposta disponível.",
      "Com a resposta já gasta, pode reconhecer o som, mas não ganha outra reação."
    ]
  },
  {
    "id": "reflexos-tateis",
    "name": "Reflexos Táteis",
    "branch": "Chakra · Sentidos",
    "req": "Tato Aguçado 2",
    "effects": [
      "Nota toque inesperado",
      "Distingue direção da pressão",
      "Usa resposta existente quando o contato for gatilho válido",
      "Distingue impacto de vibração contínua",
      "Com dois contatos na mesma superfície, indica a origem provável"
    ],
    "rules": "0 CH adicional no uso normal. É necessário estímulo acessível. Use o maior bônus sensorial aplicável, teto +2 por confronto. Estágio 3 +1 PER para identificar a direção de um contato válido; estágio 5 +2 com dois contatos numa superfície contínua. A vulnerabilidade do canal ampliado a Genjutsu permanece.",
    "tests": [
      "Dois contatos em superfície contínua, PER +2 mais 2 supera +3 e estima a origem da vibração.",
      "Piso desconectado corta a propagação; nenhum bônus cria contato."
    ]
  },
  {
    "id": "infusao-de-chakra",
    "name": "Infusão de Chakra",
    "branch": "Chakra · Yang",
    "req": "Transferência de Chakra 1",
    "effects": [
      "10 CH · +1 CON em uma resistência física até o fim do próximo turno do aliado. · O aliado resiste ao impacto de uma queda.",
      "12 CH · Mantenha o reforço por até dois turnos do aliado. · O aliado aguenta duas etapas de uma retirada.",
      "16 CH · Ao ativar, escolha um único bônus: +1 CON em resistência física ou +1 FOR em sustentação. Essa escolha substitui o reforço do estágio anterior. Dura até dois turnos. · O aliado usa FOR para sustentar uma viga.",
      "20 CH · Troque a escolha uma vez na ação de manutenção. · Depois de sustentar a viga, o aliado passa a resistir ao impacto.",
      "24 CH · +1 CON e +1 FOR por até dois turnos, só um bônus por confronto. · O aliado sustenta a viga e depois resiste à queda."
    ],
    "rules": "ID infusao_de_chakra. Compra: Transferência de Chakra 1. Um aliado por contato. O doador paga o custo integral, sem desconto de Transferência. O alvo recebe um reforço temporário e zero CH na reserva. Cada alvo pode receber uma infusão por cena. Bônus de infusão não se somam. Para sustentar, mantenha contato e use a ação da rodada seguinte, sem novo custo dentro da duração. Romper o contato encerra o efeito.",
    "tests": [
      "Estágio 3, paga 16 CH e escolhe +1 FOR; FOR +2 supera oposição +2 na sustentação.",
      "O contato rompe antes da manutenção; não recebe bônus de CON nem CH na reserva."
    ]
  },
  {
    "id": "cirurgia-de-guerra",
    "name": "Cirurgia de Guerra",
    "branch": "Chakra · Yang",
    "req": "Mestre da Medicina 3, Cirurgia Isolada 1 e Infusão de Chakra 2",
    "effects": [
      "16 CH · Estabilize uma ferida crítica acessível com instrumentos. · Interrompa a piora de um ferimento durante a retirada.",
      "20 CH · Use Yang no lugar de instrumentos simples e do preparo básico. · Atenda um aliado sem kit em uma passagem protegida.",
      "24 CH · Estabilize um paciente em estado crítico por uma lesão tratável. · A vítima pode ser transportada para receber cura.",
      "28 CH · Uma vez por procedimento, vença em CTR para manter a intervenção sob pressão. · Um impacto próximo ameaça interromper o atendimento.",
      "32 CH · Estabilize dois focos acessíveis no mesmo paciente em uma ação. · Controle dois focos antes da evacuação."
    ],
    "rules": "ID cirurgia_de_guerra. Compra: Mestre da Medicina 3, Cirurgia Isolada 1 e Infusão de Chakra 2. Uma ação por contato, um paciente diagnosticado. Pague ao iniciar. Use CTR contra a pressão da cena se houver interrupção. A intervenção só trata lesões acessíveis. O estágio 2 substitui instrumentos simples e preparo básico. A cirurgia de órgão continua exigindo o estágio correspondente de Cirurgia Isolada.",
    "tests": [
      "Estágio 2, paga 20 CH e estabiliza ferida acessível em uma ação de campo.",
      "Lesão de órgão fora do alcance exige Cirurgia Isolada compatível; a perk não devolve HP."
    ]
  },
  {
    "id": "amputamento-incisivo",
    "name": "Amputamento Incisivo",
    "branch": "Chakra · Yang",
    "req": "Regeneração Avançada 2 e Mestre da Medicina 4",
    "effects": [
      "12 CH · Corte e sele tecido superficial inviável. · Retire tecido danificado na borda de uma ferida.",
      "16 CH · Sele a incisão profunda e proteja a área contra nova contaminação durante o transporte. · Proteja a incisão de um ferimento aberto.",
      "22 CH · Separe um membro inviável e controle o sangramento da incisão. · Libere o paciente de um membro preso e irrecuperável.",
      "26 CH · Isole uma fonte localizada de contaminação na área removida. · Impeça que o foco removido continue expondo o paciente.",
      "30 CH · Realize a intervenção em campo com proteção mínima, sob confronto de CTR se houver pressão. · Atenda um paciente durante uma retirada."
    ],
    "rules": "ID amputamento_incisivo. Compra: Regeneração Avançada 2 e Mestre da Medicina 4. Procedimento médico sobre lesão diagnosticada, com consentimento ou autorização de emergência da mesa. Exige contato, uma ação e acesso à região. Sem uso ofensivo. O corte sela apenas a própria incisão. Registre a perda do membro e as limitações resultantes.",
    "tests": [
      "Estágio 3, 22 CH e autorização de emergência; resolve condição médica e sela a própria incisão.",
      "Toxina já circulante continua exigindo tratamento próprio; não usa a perk como ataque."
    ]
  },
  {
    "id": "alteracao-parcial",
    "name": "Alteração Parcial",
    "branch": "Chakra · Yang",
    "req": "Controle de Energia Espiritual Básica 2",
    "effects": [
      "8 / 2 · +1 FOR para sustentar peso com a região alterada ou +1 CON para resistir a impacto nela. Você alarga o antebraço e usa FOR +1 para manter uma viga erguida.",
      "10 / 2 · Mantém o bônus ao caminhar devagar. Você leva a viga até um apoio sem perder a sustentação.",
      "12 / 3 · +2 no total para a função escolhida. Com FOR +2 e sustentação, dispute um empurrão com +4 quando a técnica aceitar FOR.",
      "14 / 3 · Uma vez por rodada, no início do seu turno, troque sustentação por proteção ou vice-versa na mesma região, sem gastar ação.",
      "16 / 4 · Mantém o bônus no deslocamento normal. Uma vez por rodada, ao vencer o confronto que impõe deslocamento forçado, pode escolher permanecer na casa atual se o efeito permitir resistir ao deslocamento. O dano é resolvido normalmente."
    ],
    "rules": "ID criacao_e_alteracao_parcial. Compra: Controle de Energia Espiritual Básica 2. Escolha sustentação ou proteção numa região. Ativação usa ação, CH e Vigor inicial. Pague Vigor nas rodadas seguintes. Uma forma ativa, sem bônus de ataque ou dano.",
    "tests": [
      "Estágio 5: 16 CH e 12 VIG em três rodadas; FOR +4 vence empuxo +3.",
      "Um ataque que não admite resistência por FOR usa sua defesa normal."
    ]
  },
  {
    "id": "alteracao-combinada",
    "name": "Alteração Combinada",
    "branch": "Chakra · Yang",
    "req": "Alteração Parcial 3",
    "effects": [
      "16 / 4 · Distribua +2 na função principal e +1 na secundária, entre sustentação e proteção. Braços reforçados sustentam uma carga e o tronco amortiza impactos, em confrontos separados.",
      "18 / 4 · Mobilidade entra nas opções, com +1 ou +2 AGI conforme a função escolhida. Reforce pernas e tronco para cruzar escombros carregando peso.",
      "20 / 5 · Ambas as funções passam a +2 em seus confrontos. Você usa AGI para cruzar o entulho e FOR para sustentar a carga.",
      "22 / 5 · Uma vez por rodada, no início do turno, troque uma função preparada sem gastar outra ação.",
      "24 / 6 · Mantém as duas funções durante deslocamento normal. Uma vez no próprio turno, pode atravessar uma casa de terreno difícil por custo normal quando a travessia for fisicamente possível e mobilidade estiver preparada. O restante do trajeto segue a regra do terreno."
    ],
    "rules": "ID criacao_e_alteracao_combinada. Compra proposta: Parcial 3. Ativação usa ação, CH e Vigor inicial. Pague Vigor nas rodadas seguintes. Uma forma ativa, sem bônus de ataque ou dano.",
    "tests": [
      "Estágio 5: 24 CH e 18 VIG em três rodadas; AGI +4 cruza terreno e CON +4 vence impacto em disputa distinta.",
      "Sem 6 VIG no início da rodada, perde a forma antes de usar a travessia facilitada."
    ]
  },
  {
    "id": "alteracao-completa",
    "name": "Alteração Completa",
    "branch": "Chakra · Yang",
    "req": "Alteração Combinada 3 e Fluxo de Chakra 4",
    "effects": [
      "24 / 8 · Prepare +2 em duas funções e +1 na terceira. Em uma retirada, você pode atravessar escombros, sustentar uma estrutura e resistir a impacto sem trocar de forma.",
      "26 / 8 · Mantém as três funções durante deslocamento normal.",
      "28 / 10 · As três funções passam a +2 nos respectivos confrontos. Uma vez no próprio turno, trate uma casa de terreno difícil atravessável como terreno normal para o custo do movimento.",
      "30 / 10 · No início de cada turno, escolha uma função prioritária com +3 total até seu próximo turno. As demais ficam em +2.",
      "32 / 12 · Uma vez por rodada, pode escolher a prioridade ao declarar o primeiro confronto pertinente, em vez de fixá-la no início do turno. Se o inimigo tentar expulsar você da passagem, priorize FOR +3 quando a técnica aceitar esse confronto. As outras funções ficam em +2. A escolha não concede outra resposta. Empregue o primeiro confronto pertinente como janela de escolha, mesmo no turno adversário."
    ],
    "rules": "ID criacao_e_alteracao_completa. Compra proposta: Combinada 3 e Fluxo de Chakra 4. O custo de Vigor da tabela já é o dobro da Combinada. Ativação usa ação, CH e Vigor inicial. Pague Vigor nas rodadas seguintes. Uma forma ativa, sem bônus de ataque ou dano.",
    "tests": [
      "Estágio 5: prioriza AGI +5 contra +4 quando o piso cede; custo 32 CH e 36 VIG em três rodadas.",
      "Com 40 VIG iniciais, sobram 4; não mantém a quarta rodada de 12 VIG."
    ]
  },
  {
    "id": "fundamentos-de-senjutsu",
    "name": "Fundamentos de Senjutsu",
    "branch": "Invocações · Pacto do Sapo",
    "req": "Treinamento Sábio confirmado pela ADM",
    "effects": [
      "Sinta a energia natural.",
      "Capte em repouso.",
      "Equilibre a captação sob supervisão.",
      "Sustente o equilíbrio em movimento leve.",
      "Conclua o treinamento que dá acesso ao modo sábio da escola."
    ],
    "rules": "O modo possui custo, duração e limites próprios.",
    "tests": [
      "Marco de treino dos Sapos libera estudo; Fundamentos 5 passa a cumprir a parcela de formação do Mestre.",
      "Pacto sem conclusão de treino registrada não abre a compra."
    ]
  },
  {
    "id": "mestre-do-senjutsu",
    "name": "Mestre do Senjutsu",
    "branch": "Invocações · Senjutsu",
    "req": "Fundamentos 5, Infusão 2 e Fluxo 5",
    "effects": [
      "3 CH · Uma vez por cena, +2 CTR para sustentar o próprio modo diante de interrupção. CTR +2 passa a +4 contra impacto +3.",
      "10 CH · Infusão por um turno. Escolha +2 FOR em sustentação ou +2 CON em resistência física. O aliado reforçado sustenta uma viga.",
      "13 CH · Oferece as duas funções e acrescenta mobilidade com +2 AGI em terreno difícil. Use um bônus por confronto. O aliado atravessa escombros e depois segura uma carga.",
      "16 CH · Até dois turnos com manutenção. +2 CTR do receptor no teste inicial. CTR +1 vira +3 contra dificuldade +2.",
      "20 CH · No segundo turno, escolha uma função para +3, mantendo as outras em +2. Se empatar no teste desse turno, o receptor pode encerrar antes de sofrer a perda de Vigor."
    ],
    "rules": "O Pacto do Sapo (ID sapo) é a primeira porta proposta. A família existe no catálogo de Invocações, sem regra publicada que libere Senjutsu. Acrescentar treinamento sábio ao pacto antes de vinculá-lo à perk. A base proposta ensina sentir energia natural (1), captar em repouso (2), equilibrar a captação sob supervisão (3), sustentar o equilíbrio em movimento leve (4) e concluir o treinamento que dá acesso ao modo sábio da escola (5). A ficha do modo define duração, custo e falhas. Pacto ou invocação por si só não concedem o modo.\n\nMestre do Senjutsu exige Fundamentos 5, Infusão de Chakra 2 e Fluxo de Chakra 5. Os estágios de infusão mantêm as condições de contato, fonte e rejeição do piloto. Só recebe aliado disposto e compatível, fora de Senjutsu ativo, inclusive o de Jūgo. CTR do receptor contra +2 no piloto. Empate suspende o efeito e custa 5 Vigor. Derrota encerra e cobra a mesma consequência.",
    "tests": [
      "Receptor compatível, CTR +1 mais 2 supera +2; gasta 20 CH para a infusão de estágio 5.",
      "Na manutenção, CTR +2 empata +2; no estágio 5 encerra antes de perder 5 VIG."
    ]
  },
  {
    "id": "mestre-do-chakra-biju",
    "name": "Mestre do Chakra Bijū",
    "branch": "Jinchūriki",
    "req": "Marco Jinchūriki Perfeito, Infusão 2 e Fluxo 5",
    "effects": [
      "12 CH · Manto em um aliado por um turno. +2 CON em resistência a impacto físico.",
      "15 CH · O manto oferece +2 CON contra impacto e +2 FOR para resistir a empuxo, quando o efeito aceitar FOR. Um bônus por confronto.",
      "18 CH · Uma vez durante a infusão, vitória na resistência com a função escolhida reduz em uma casa o deslocamento forçado restante, até zero, se a ficha permitir mitigá-lo. Dano segue a técnica.",
      "22 CH · Até dois turnos com manutenção. +2 CTR do receptor no teste inicial.",
      "26 CH · Pode dividir o manto entre dois aliados ao alcance, ambos em contato e com teste próprio. Declare os dois na ativação. Pode sustentar só quem mantiver o contato. A mitigação do estágio 3 vale uma vez por receptor."
    ],
    "rules": "Compra bloqueada a quem não é Jinchūriki. Pré-requisitos propostos: Infusão 2, Fluxo de Chakra 5 e um marco registrado de controle estável da própria Bijū. Usar Jinchūriki Perfeito (mm_3906625259) como referência para o marco. Hoje é um nó-guia de máximo 0, sem requisito ou efeito configurado. A compra precisa de um marco verificável na ficha antes da publicação. Compra e uso dependem da própria fonte. Para infundir, o doador precisa estar com a fonte ativa e controlada. O aliado deve estar disposto, apto a receber o manto e sem outra fonte Bijū ativa. A infusão não entrega CH à reserva, fusão elemental ou técnicas da criatura. CTR contra +3 no piloto. Empate suspende o reforço e derrota encerra. Ambos custam 5 CH próprios do receptor.",
    "tests": [
      "No estágio 5 paga 26 CH; receptor com CTR +2 mais 2 supera +3 e recebe manto.",
      "Outro receptor com CTR 0 mais 2 perde contra +3; perde 5 CH próprios sem cancelar o primeiro."
    ]
  },
  {
    "id": "mestre-das-maldicoes",
    "name": "Mestre das Maldições",
    "branch": "Chakra · Yang",
    "req": "Infusão 2 e Controle de Energia Espiritual Básica 3",
    "effects": [
      "0 CH adicional · Aplique uma marca conhecida compatível em um alvo por contato. Exemplo: grave uma Marca da Maldição com a ficha dela.",
      "4 CH adicionais · Em uma aplicação disputada, +1 CTR para gravar. Exemplo: CTR +2 vira +3 contra ESP +2.",
      "6 CH adicionais · Configure um gatilho permitido na ficha da marca. Exemplo: a marca reage à entrada na área selada se a técnica previr esse gatilho.",
      "8 CH adicionais · Infunda uma carga de Chakra própria em marca compatível. Ela pode ser gasta uma vez para executar o efeito previsto. CH da carga é pago à parte conforme o Jutsu.",
      "10 CH adicionais · Configure um gatilho e infunda uma carga na mesma aplicação, se a técnica permitir os dois. O +1 CTR do estágio 2 pode ser usado nesta aplicação. Exemplo: marque uma ordem restrita e arme o gatilho para uma única ativação."
    ],
    "rules": "Compra proposta: Infusão de Chakra 2 e Controle de Energia Espiritual Básica 3. A maestria permite aplicar, infundir e configurar Jutsus de marca conhecidos. A ficha de cada marca define alvo, contato, custo, duração, efeito, gatilho e remoção. Uma ação para aplicar, salvo regra própria da técnica. Para aplicação resistida, usar CTR do aplicador contra ESP do alvo no piloto. Vitória grava. Empate ou derrota impedem a gravação e mantêm o custo pago. Aplique as regras de consentimento e resistência que o RPG usa para efeitos persistentes. A técnica conhecida define ordem e gatilho. A ativação tem confronto separado quando a ficha exigir.",
    "tests": [
      "Marca hipotética 14 CH mais 10 de maestria e 6 de carga: 30 CH; CTR +3 vence ESP +2 na gravação.",
      "A ativação prevista exige outro confronto; empate do alvo resiste à ordem e consome a carga."
    ]
  },
  {
    "id": "controle-de-energia-mental-basica",
    "name": "Controle de Energia Mental Básica",
    "branch": "Chakra · Yin",
    "req": "nível 1",
    "effects": [
      "Forma Yin simples",
      "registra referência original",
      "distingue estímulo de hipótese",
      "identifica contradição já percebida",
      "+1 INT uma vez por cena para confrontar uma contradição com evidência independente."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Etapa de descoberta, INT +2 mais 1 vence dificuldade +2 com evidência independente acessível.",
      "Sem contradição acessível, a perk não cria uma janela de investigação."
    ]
  },
  {
    "id": "controle-de-chakra-parasitario",
    "name": "Controle de Chakra Parasitário",
    "branch": "Chakra · Yin",
    "req": "Básica 2",
    "effects": [
      "Usa um canal autorizado",
      "distingue quem foi efetivamente afetado",
      "sustenta o vínculo permitido",
      "libera um alvo selecionável",
      "+1 CTR uma vez por cena na interferência do próprio vínculo."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Ao sustentar elo elegível, CTR +2 mais 1 vence interferência +2.",
      "Canal bloqueado antes da exposição impede o vínculo, mesmo com controle suficiente."
    ]
  },
  {
    "id": "molde-yin-intermediario",
    "name": "Molde Yin Intermediário",
    "branch": "Chakra · Yin",
    "req": "Básica 3",
    "effects": [
      "Cria configuração composta prevista",
      "mantém suas partes coerentes",
      "sustenta ao mover-se quando permitido",
      "reposiciona um componente na manutenção",
      "alterna entre duas configurações escritas sem refazer a aplicação."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Jutsu escrito admite duas configurações; alterna a silhueta na manutenção sem nova entrada.",
      "Técnica sem manutenção móvel termina ou preserva a forma conforme sua ficha; o molde não cria exceção."
    ]
  },
  {
    "id": "molde-yin-avancado",
    "name": "Molde Yin Avançado",
    "branch": "Chakra · Yin",
    "req": "Intermediário 5",
    "effects": [
      "Separa camadas principal e de apoio",
      "pode abandonar a de apoio na manutenção",
      "declara um gatilho principal em técnica multicanal",
      "troca uma camada autorizada",
      "+2 CTR uma vez por cena para segurar forma composta sob interferência contestável."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Ilusão composta contestável, CTR +2 mais 2 supera interrupção +3 uma vez na cena.",
      "Sem ação de manutenção disponível, o bônus não paga a ação nem repete entrada."
    ]
  },
  {
    "id": "genjutsu-visual",
    "name": "Genjutsu Visual",
    "branch": "Chakra · Yin",
    "req": "Parasitário 2",
    "effects": [
      "Usa referência visual direta",
      "usa reflexo se a ficha aceitar",
      "acompanha referência em movimento permitido",
      "redireciona a atenção dentro do mesmo campo na manutenção",
      "escolhe uma entre duas referências visuais válidas na declaração, com uma entrada por alvo."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Reflexo expressamente autorizado; alvo olha e CTR +3 supera ESP +2 por 16 CH no piloto.",
      "Alvo cobre o painel antes de olhar; a exposição não acontece."
    ]
  },
  {
    "id": "genjutsu-sonoro",
    "name": "Genjutsu Sonoro",
    "branch": "Chakra · Yin",
    "req": "Parasitário 2",
    "effects": [
      "Usa fonte direta audível",
      "ajusta o padrão sem trocar de fonte",
      "usa eco somente se a ficha autorizar",
      "muda padrão quando a técnica permitir manutenção",
      "combina sinais na mesma aplicação sem ampliar a cobertura."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Estímulo chega pela flauta; por 24 CH no piloto, CTR +3 supera ESP +2.",
      "Porta vedada deixa o segundo alvo fora do som, sem confronto."
    ]
  },
  {
    "id": "genjutsu-olfativo",
    "name": "Genjutsu Olfativo",
    "branch": "Chakra · Yin",
    "req": "Parasitário 2",
    "effects": [
      "Declara odor autorizado",
      "escolhe um trajeto permitido dentro da área",
      "distingue zona exposta de zona vedada",
      "reajusta a posição do foco em propagação autorizada",
      "mantém duas referências na mesma área, com um gatilho declarado."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Aroma chega à casa exposta; CTR +3 supera ESP +2; 16 CH e 6 de manutenção no piloto.",
      "Alvo sai pela porta vedada; na ficha de exposição contínua, a influência termina."
    ]
  },
  {
    "id": "genjutsu-gustativo",
    "name": "Genjutsu Gustativo",
    "branch": "Chakra · Yin",
    "req": "Parasitário 2",
    "effects": [
      "Precisa perceber sabor",
      "escolhe nota autorizada",
      "reconhece amostra exposta antes da entrada",
      "sustenta a alteração na janela prevista",
      "alterna duas notas após a entrada sem testar aplicação de novo."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Sabor previsto é percebido e CTR +3 supera ESP +2 por 16 CH no piloto.",
      "Segurar o recipiente ou recusar a prova não aciona o gatilho."
    ]
  },
  {
    "id": "visao-do-pesadelo",
    "name": "Visão do Pesadelo",
    "branch": "Chakra · Yin",
    "req": "Visual 3",
    "effects": [
      "Altera um marco visível",
      "altera referência conectada",
      "muda distância aparente",
      "desloca um marco pela manutenção",
      "coordena dois marcos na mesma cena ilusória, com evidências reais ainda verificáveis."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Jutsu permite distorcer um marco; a saída real parece fechada e o alvo busca outra rota.",
      "Toque revela o vão e abre a descoberta; a ruptura segue o confronto próprio."
    ]
  },
  {
    "id": "melodia-do-pesadelo",
    "name": "Melodia do Pesadelo",
    "branch": "Chakra · Yin",
    "req": "Sonoro 3",
    "effects": [
      "Distorce uma fonte individual",
      "muda distância aparente",
      "muda direção aparente",
      "escolhe qual das duas ajustar na manutenção",
      "combina direção e distância. Área sustentada fica com Composição Sonora."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Fonte individual parece próxima e à esquerda, nas duas alterações previstas.",
      "Sinal externo incompatível permite investigar; a perk não expande a cobertura sonora."
    ]
  },
  {
    "id": "perfume-demoniaco",
    "name": "Perfume Demoníaco",
    "branch": "Chakra · Yin",
    "req": "Olfativo 3",
    "effects": [
      "Escolhe uma referência evocada pelo odor",
      "associa a referência a cenário previsto",
      "muda o foco entre dois elementos desse cenário",
      "troca uma referência na manutenção",
      "mantém duas associações autorizadas, sem ler lembranças reais ou impor ação."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Odor percebido ancora a imagem de abrigo prevista no Jutsu.",
      "Alvo sem exposição não recebe o cenário, e o usuário não acessa memórias reais."
    ]
  },
  {
    "id": "polen-imperceptivel",
    "name": "Pólen Imperceptível",
    "branch": "Chakra · Yin",
    "req": "Olfativo 2",
    "effects": [
      "Usa odor de fundo permitido",
      "declara o gatilho na cena sem entregá-lo à percepção do personagem",
      "+1 CTR para ocultar a origem contra PER",
      "troca referência de disfarce na manutenção",
      "+2 CTR total na ocultação se duas referências adequadas já estiverem presentes. O bônus não afeta a entrada."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Duas referências reais, CTR +2 mais 2 supera PER +3 para ocultar a origem.",
      "Ao aplicar, ainda usa CTR normal contra ESP; cobertura que bloqueia o odor impede a entrada."
    ]
  },
  {
    "id": "lingua-da-besta",
    "name": "Língua da Besta",
    "branch": "Chakra · Yin",
    "req": "Gustativo 2",
    "effects": [
      "Declara uma nota de preparação",
      "prepara vínculo sem disparar",
      "usa segunda nota autorizada depois, em outra exposição, para disparar a única entrada",
      "escolhe na preparação entre duas segundas notas previstas",
      "pode cancelar o vínculo antes da entrada. Se a técnica não autorizar duas exposições, esta especialização não se aplica."
    ],
    "rules": "Duas exposições autorizadas pelo Jutsu. A primeira prepara e já paga; a segunda dispara uma entrada. A exposição pode ser evitada.",
    "tests": [
      "Primeira exposição prepara, segunda aciona uma única entrada; CTR +3 vence ESP +2.",
      "Alvo recusa a segunda exposição; nenhuma disputa é feita e os 16 CH preparados permanecem gastos."
    ]
  },
  {
    "id": "interrogatorio-parasitario",
    "name": "Interrogatório Parasitário",
    "branch": "Chakra · Yin",
    "req": "Parasitário 2",
    "effects": [
      "Uma pergunta em contato",
      "distingue silêncio de indício",
      "pede um detalhe pela manutenção",
      "+1 INT uma vez por cena com evidência independente",
      "compara duas respostas sobre o mesmo assunto sem presumir que são verdadeiras."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Pergunta única em contato e referência externa; INT +2 mais 1 supera dificuldade +2 de interpretação.",
      "Contato quebra antes da manutenção; silêncio não confirma resposta nem rota."
    ]
  },
  {
    "id": "navegacao-mental",
    "name": "Navegação Mental",
    "branch": "Chakra · Yin",
    "req": "Interrogatório 3",
    "effects": [
      "Uma referência concreta",
      "distingue associação de possível lembrança",
      "busca segunda pista na janela autorizada",
      "+1 INT uma vez por cena com evidência independente",
      "organiza as duas pistas numa sequência provável, com lacunas explícitas."
    ],
    "rules": "0 CH adicional; pague pelo Jutsu. Gatilho, entrada, percepção e ruptura seguem janelas separadas. Sem reaplicação automática.",
    "tests": [
      "Duas pistas válidas permitem propor ordem de ponte e bandeira; INT +2 mais 1 supera +2 com evidência externa.",
      "Ponte parecida sem confirmação não identifica a travessia nem autoriza ler a mente inteira."
    ]
  },
  {
    "id": "composicao-sonora",
    "name": "Composição Sonora",
    "branch": "Chakra · Yin",
    "req": "Genjutsu Sonoro 3",
    "effects": [
      "Usa uma fonte audível e uma área escrita no Jutsu",
      "Mantém uma paisagem sonora sem mudar a área",
      "Acrescenta uma segunda camada fictícia autorizada",
      "Muda o foco dentro da área com a ação de manutenção",
      "Combina cenário e sinais sonoros com uma disputa de entrada por alvo, sem ampliar área"
    ],
    "rules": "Use voz, instrumento ou fonte prevista. Área, resistência, custo e manutenção vêm do Jutsu.",
    "tests": [
      "Com Jutsu C compatível, 24 CH e mais 8 de manutenção permitem mudar o foco sem ampliar a área.",
      "Alvo rompe e não é reaplicado na mesma instância; interromper a fonte encerra a manutenção se a ficha exigir."
    ]
  },
  {
    "id": "primeiros-socorros",
    "name": "Primeiros Socorros",
    "branch": "Mental · Pesquisa Básica",
    "req": "Personagem nível 1, nó sob Pesquisa Básica",
    "effects": [
      "Avalie consciência, respiração e sangramento visível em uma ação; identifique o ferido que precisa de ajuda primeiro.",
      "Imobilize uma lesão aparente com suporte adequado; transporte um ferido sem agravamento pelo manuseio comum.",
      "Controle um sangramento externo acessível com material e uma ação; evite o próximo pulso se a intervenção terminar a tempo.",
      "Faça triagem de vários feridos num exame; priorize quem está piorando, com uma ação separada por tratamento.",
      "Estabilize temporariamente um trauma grave que admita socorro em campo; transporte até atendimento avançado na janela definida pela ficha."
    ],
    "rules": "0 CH. Requer tempo, acesso e materiais. A cura de HP segue as técnicas próprias; os procedimentos e exames cuidam da condição indicada.",
    "tests": [
      "Um foco externo acessível recebe tratamento a tempo; evita o próximo pulso de 5 HP sem devolver HP perdido.",
      "Material indisponível ou foco interno exige outro atendimento; a triagem não estabiliza automaticamente."
    ]
  },
  {
    "id": "medicina-intermediaria",
    "name": "Medicina Intermediária",
    "branch": "Mental · Pesquisa Básica",
    "req": "Primeiros Socorros 3",
    "effects": [
      "Reconheça sinais de fratura, infecção ou lesão interna em exame direto; suspeite de lesão que a triagem externa não revelou.",
      "Trate ferimento comum fora da pressão do combate; limpe e imobilize com o kit apropriado.",
      "Compare dois exames e reconheça piora; encaminhe quando a condição avançar.",
      "Prepare o paciente e o material para o cirurgião; o procedimento ainda exige sua própria janela.",
      "Estabilize provisoriamente uma lesão interna que admita transporte; o atendimento definitivo continua pendente."
    ],
    "rules": "0 CH. Requer tempo, acesso e materiais. A cura de HP segue as técnicas próprias; os procedimentos e exames cuidam da condição indicada.",
    "tests": [
      "Dois exames de paciente estabilizado revelam piora e permitem preparar encaminhamento.",
      "Lesão interna fora do acesso clínico precisa de cirurgia; diagnóstico não fecha a ferida."
    ]
  },
  {
    "id": "cirurgiao-de-humanos",
    "name": "Cirurgião de Humanos",
    "branch": "Mental · Pesquisa Básica",
    "req": "Medicina Intermediária 3",
    "effects": [
      "Complete procedimento simples planejado em paciente estabilizado; remova um fragmento acessível em posto equipado.",
      "Controle sangramento e feche área superficial durante a operação; encerre o foco tratado conforme a ficha.",
      "Trate uma lesão profunda localizada com material e assistência adequados; priorize o foco confirmado no exame.",
      "Conduza operação urgente em paciente estabilizado com a janela e a estrutura previstas; a urgência não reduz a operação a uma ação.",
      "Trate múltiplas regiões diagnosticadas numa cirurgia complexa com equipe, tempo e instrumentos; cada foco mantém suas condições de sucesso."
    ],
    "rules": "0 CH. Requer tempo, acesso e materiais. A cura de HP segue as técnicas próprias; os procedimentos e exames cuidam da condição indicada.",
    "tests": [
      "Paciente estabilizado e posto equipado permitem tratar um foco profundo identificado.",
      "Sem tempo, instrumentos ou assistência exigida pela ficha, a cirurgia não cabe em uma ação de campo."
    ]
  },
  {
    "id": "anatomia-e-medicina-legista",
    "name": "Anatomia e Medicina Legista",
    "branch": "Mental · Pesquisa Básica",
    "req": "Primeiros Socorros 2",
    "effects": [
      "Classifique ferimentos externos observados; diferencie impacto, corte e perfuração no laudo.",
      "Descreva sinais internos acessíveis a exame compatível; registre quando o achado não é conclusivo.",
      "Colete e preserve amostras de jogo com material apropriado; mantenha identificada a origem.",
      "Compare marcas para estimar a ordem dos eventos; uma marca mais antiga pode anteceder o confronto.",
      "Reconstrua uma hipótese com vestígios independentes; se dois cenários explicarem os sinais, preserve ambos."
    ],
    "rules": "0 CH. Requer tempo, acesso e materiais. A cura de HP segue as técnicas próprias; os procedimentos e exames cuidam da condição indicada.",
    "tests": [
      "Dois vestígios preservados distinguem corte e impacto e sustentam uma ordem provável.",
      "Marcas inconclusivas deixam duas hipóteses; a identidade do autor não é dada pela perk."
    ]
  },
  {
    "id": "medicina-veterinaria",
    "name": "Medicina Veterinária",
    "branch": "Mental · Pesquisa Básica",
    "req": "Primeiros Socorros 2",
    "effects": [
      "Avalie respiração, ferimentos e comportamento de um animal comum alcançável; diferencie pânico de sinal observável de lesão.",
      "Prepare transporte de animal cujo porte permita manuseio; uma maca adequada evita piora comum.",
      "Trate ferida externa de espécie conhecida com material compatível; controle um foco acessível.",
      "Reconheça sinais de doença ou lesão interna e prepare encaminhamento; registre o que exige especialista.",
      "Estabilize temporariamente um animal em estado grave, quando houver acesso, equipe e material; cirurgia animal segue sua perk."
    ],
    "rules": "0 CH. Requer tempo, acesso e materiais. A cura de HP segue as técnicas próprias; os procedimentos e exames cuidam da condição indicada.",
    "tests": [
      "Animal de espécie conhecida e acesso seguro: estabiliza ferida externa com material compatível.",
      "Animal sem contenção segura ou lesão que exige cirurgia deve ser encaminhado; a perk não dá cura de HP."
    ]
  },
  {
    "id": "corpo-compartilhado",
    "name": "Corpo Compartilhado",
    "branch": "Kekkei Genkai Física · Sōma no Kō",
    "req": "Sakon e Ukon, nível 10",
    "effects": [
      "Permite a condição de corpo compartilhado da dupla vinculada.",
      "Troca a liderança no começo do turno.",
      "Um gêmeo assume a atenção enquanto o outro mantém a tarefa declarada, com a mesma economia de ações.",
      "Permite separação temporária quando a ficha da técnica definir ação, duração e recursos.",
      "Permite reunião por contato pela ação da técnica, preservando saldos e condições existentes."
    ],
    "rules": "O estágio 1 é concedido no nível 10 ao clã elegível quando a integração da ficha estiver disponível. Os seguintes custam 1 Perk cada. A ficha do Jutsu determina ação, duração e custo.",
    "tests": [
      "Dupla elegível de nível 10 usa estágio 1 e compartilha uma economia de ações.",
      "Pedido de separação sem Jutsu que defina recursos e duração fica inelegível, mesmo com estágio 4."
    ]
  },
  {
    "id": "moldagem-ossea",
    "name": "Moldagem Óssea",
    "branch": "Kekkei Genkai Física · Shikotsumyaku",
    "req": "Kaguya, nível 10",
    "effects": [
      "Adensar os próprios ossos de uma região, como antebraço, canela ou caixa torácica, para a defesa que o Jutsu autoriza. · Use a resposta de um Jutsu defensivo para reforçar o antebraço na linha de uma pancada. Resolva a mitigação da ficha; costas e pernas continuam sem esse reforço.",
      "Moldar uma extensão contínua do osso próprio. Ela ocupa o alcance declarado pelo Jutsu, limitado a contato neste degrau. · Um Jutsu de lâmina óssea pode formar a extensão no antebraço e atacar um alvo adjacente na ação normal. Sem revestir a mão inteira, disparar o osso ou alcançar uma segunda casa por conta da perk.",
      "Escolher uma função autorizada para a região na ativação. Sustentação melhora a distribuição de carga; proteção recebe impacto na linha coberta. Cada função usa o confronto previsto pela técnica. · Com a perna reforçada para sustentar uma viga, use FOR se houver disputa. Se tiver ativado proteção no antebraço, use a defesa da técnica contra o impacto coberto. A mesma ativação concede uma função.",
      "Manter duas regiões do mesmo corpo num Jutsu que permita cobertura dupla, com a manutenção da ficha. Cada região vale só no evento pertinente. · Proteja antebraço e canela durante uma retirada. Uma pancada na canela usa a proteção daquela região uma vez; não soma a proteção do antebraço nem recebe uma segunda resposta.",
      "Recolher a extensão ainda ligada ao corpo ao encerrar a técnica, na janela de encerramento da ficha, e liberar o movimento comprometido por aquela forma. · Recolha a lâmina de antebraço antes de atravessar uma abertura estreita. Um projétil já lançado ou material desprendido não retorna. A retração não recupera CH, HP nem cura fraturas."
    ],
    "rules": "O estágio 1 é concedido no nível 10 ao clã elegível quando a integração da ficha estiver disponível. Os seguintes custam 1 Perk cada. A ficha do Jutsu determina ação, duração e custo.",
    "tests": [
      "Jutsu defensivo hipotético de 16 CH cobre antebraço e canela no estágio 4; ataque à canela usa só a sua cobertura.",
      "Ataque às costas fica fora; extensão ainda ligada pode retrair pela janela da ficha, fragmento separado não volta."
    ]
  }
];

for (const p of lotePerksRevisado) {
  skillArticleMetadata[p.id] = {
    type: "Perk revisada", activation: "Conforme a regra de uso",
    cost: "Consulte o estágio e a ficha aplicável", prerequisites: [],
    prerequisitesText: p.req
  };
  const article = {
    id: p.id, name: p.name, category: "Skill · " + p.branch, status: "Aprovada",
    summary: p.effects[0],
    facts: { "Requisitos de compra": p.req, "Estágios": "5", "Custo de progressão": p.branch.startsWith("Kekkei Genkai Física") ? "Estágio 1 concedido à linhagem; 1 Perk por próximo estágio" : "1 Perk por estágio" },
    sections: [
      ...p.effects.map((effect, i) => ["Estágio " + (i + 1), effect]),
      ["Regras de uso", p.rules],
      ["Simulação de mesa 1 · Uso", p.tests[0]],
      ["Simulação de mesa 2 · Limite ou contrajogo", p.tests[1]]
    ],
    related: ["simulacoes-das-perks"]
  };
  const index = articles.findIndex(entry => entry.id === p.id);
  if (index < 0) articles.push(article);
  else articles[index] = { ...articles[index], ...article };
}

articles.push({
  id: "simulacoes-das-perks",
  name: "Simulações das perks revisadas",
  category: "Skill · Guia de testes",
  status: "Aprovada",
  summary: "Abra uma perk para consultar cinco estágios, requisitos e dois cenários de mesa.",
  facts: { "Perks": String(lotePerksRevisado.length), "Cenários": String(lotePerksRevisado.length * 2) },
  sections: [
    ["Como ler", "Os cenários são simulações de mesa com valores de exemplo. A ficha do Jutsu, da arma e as regras da cena definem quais efeitos se aplicam. Os verbetes registram a revisão de regras e não concedem compras automaticamente."]
  ],
  related: lotePerksRevisado.map(perk => perk.id)
});