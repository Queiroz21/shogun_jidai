const skillArticleDefaults = {
  type: "Não definido",
  activation: "Não definido",
  cost: "Não se aplica",
  duration: "Não se aplica",
  maintenance: "Não se aplica",
  cooldown: "Sem recarga",
  concentration: "Não"
};

const skillArticleMetadata = {
  "selos-de-mao": { type: "Passiva", activation: "Integrada à execução", prerequisites: [] },
  "canalizacao-micro": { type: "Passiva", activation: "Integrada à técnica", prerequisites: [] },
  "chakra-nos-pes": { type: "Ativa sustentada", activation: "Ação compatível com o movimento", cost: "5 Chakra", duration: "Enquanto sustentada", maintenance: "2 Chakra por turno em combate", concentration: "Quando exigida pelo confronto", prerequisites: [] },
  "fluxo-de-chakra": { type: "Passiva de sustentação", activation: "Integrada à aplicação", prerequisites: [{ id: "canalizacao-micro", name: "Canalização Micro", level: 3 }] },
  "canalizacao-fluida": { type: "Passiva de sustentação", activation: "Integrada à manutenção", prerequisites: [{ id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }, { id: "canalizacao-micro", name: "Canalização Micro", level: 3 }] },

  "reforco-muscular": { type: "Passiva", activation: "Automática em movimento elegível", prerequisites: [] },
  "salto-aprimorado": { type: "Passiva aplicada ao movimento", activation: "Ao declarar o salto", cost: "Vigor da distância real", prerequisites: [{ id: "reforco-muscular", name: "Reforço Muscular", level: 2 }] },
  "treinamento-de-mensageiro": { type: "Passiva condicional", activation: "Ao consumir o bentô do trecho", cost: "1 bentô compatível por trecho", duration: "Um trecho de viagem", prerequisites: [{ id: "salto-aprimorado", name: "Salto Aprimorado", level: 1 }] },
  "consumo-otimizado": { type: "Passiva", activation: "Ao ingerir consumível compatível", prerequisites: [{ id: "consumo-reduzido", name: "Consumo Reduzido", level: 5 }] },
  "folego-de-mensageiro": { type: "Passiva condicional", activation: "Ao consumir o bentô do trecho", cost: "1 bentô de viagem por trecho", duration: "Um trecho de viagem", prerequisites: [{ id: "treinamento-de-mensageiro", name: "Treinamento de Mensageiro", level: 1 }] },
  "resistencia-corporal": { type: "Passiva", activation: "Automática por impacto físico", prerequisites: [] },
  "levantamento-de-peso": { type: "Passiva aplicada ao esforço", activation: "Ao erguer ou sustentar", prerequisites: [{ id: "resistencia-corporal", name: "Resistência Corporal", level: 1 }] },
  "estamina-olimpica": { type: "Passiva", activation: "Automática em deslocamento prolongado", prerequisites: [{ id: "controle-de-energia-espiritual-basica", name: "Controle de Energia Espiritual Básica", level: 1 }] },
  "regeneracao-basica": { type: "Ativa", activation: "Ação principal de concentração", cost: "18% / 16% / 14% / 12% / 10% do Chakra máximo", duration: "Até concluir a ação", concentration: "Sim", prerequisites: [{ id: "controle-de-energia-espiritual-basica", name: "Controle de Energia Espiritual Básica", level: 1 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }, { id: "estamina-olimpica", name: "Estamina Olímpica", level: 2 }] },
  "vitalidade-continua": { type: "Passiva", activation: "Fim de turno sem novo dano", duration: "Contínua enquanto as condições forem cumpridas", prerequisites: [{ id: "controle-de-energia-espiritual-basica", name: "Controle de Energia Espiritual Básica", level: 2 }, { id: "regeneracao-basica", name: "Regeneração Básica", level: 2 }] },
  "recuperacao-de-folego": { type: "Ativa", activation: "Ação principal inteira", cost: "14% / 13% / 12% / 11% / 10% do Chakra máximo", duration: "Até o fim do turno", concentration: "Sim", prerequisites: [{ id: "controle-de-energia-espiritual-basica", name: "Controle de Energia Espiritual Básica", level: 3 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 3 }, { id: "vitalidade-continua", name: "Vitalidade Contínua", level: 5 }] },
  "resistencia-de-aco": { type: "Passiva", activation: "Automática após mitigação", prerequisites: [{ id: "levantamento-de-peso", name: "Levantamento de Peso", level: 1 }] },
  "pele-de-chakra": { type: "Ativa sustentada", activation: "Ação principal", cost: "10 Chakra", duration: "Enquanto sustentada", maintenance: "5 Chakra no início de cada turno", concentration: "Sim", prerequisites: [{ id: "resistencia-de-aco", name: "Resistência de Aço", level: 5 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }] },
  "imobilizacao-dolorosa": { type: "Ativa", activation: "Ação bônus durante Imobilização", cost: "10 Vigor", duration: "Instantânea", prerequisites: [{ id: "imobilizacao", name: "Imobilização", level: 1 }] },
  "projecao-e-arremessos": { type: "Ativa", activation: "Ação após pegada válida", cost: "Não definido", duration: "Instantânea", prerequisites: [{ id: "pegada-basica", name: "Pegada Básica", level: 1 }] },
  "contra-golpe-de-arremesso": { type: "Passiva condicional", activation: "Após bloqueio completo", duration: "Até o fim do próximo turno", prerequisites: [{ id: "projecao-e-arremessos", name: "Projeção e Arremessos", level: 2 }] },
  "el-luchador": { type: "Passiva aplicada à Projeção", activation: "Ao projetar contra chão sólido", prerequisites: [{ id: "pegada-basica", name: "Pegada Básica", level: 5 }, { id: "projecao-e-arremessos", name: "Projeção e Arremessos", level: 3 }] },
  "chutes-pesados": { type: "Passiva com manobra ativa", activation: "Ao declarar o chute", cost: "2 Vigor adicionais no Chute Giratório", prerequisites: [] },
  "pes-marciais": { type: "Passiva", activation: "Integrada ao chute", prerequisites: [{ id: "chutes-pesados", name: "Chutes Pesados", level: 1 }] },
  "pes-de-chakra-esmagamento": { type: "Ativa", activation: "Declarada antes do chute", cost: "5 Chakra", duration: "Um chute", prerequisites: [{ id: "pes-marciais", name: "Pés Marciais", level: 4 }] },
  "punho-basico": { type: "Passiva", activation: "Automática em soco permitido", prerequisites: [] },
  "sequencia-de-punhos": { type: "Ativa", activation: "Ação principal", cost: "10 Vigor", duration: "Dois socos", prerequisites: [{ id: "punho-basico", name: "Punho Básico", level: 1 }] },
  "punho-perfurante": { type: "Ativa", activation: "Declarada antes do soco", cost: "5 Chakra", duration: "Um soco", prerequisites: [{ id: "sequencia-de-punhos", name: "Sequência de Punhos", level: 1 }] },
  "imobilizacao-acrobatica": { type: "Ativa", activation: "Parte da ação de aproximação e Imobilização", cost: "Movimento e salto normais", duration: "Até resolver a tentativa", prerequisites: [{ id: "imobilizacao-negra", name: "Imobilização Negra", level: 1 }] },
  "quebra-de-defesa-parcial": { type: "Passiva opcional", activation: "Durante Imobilização mantida", duration: "Enquanto a contenção durar", prerequisites: [{ id: "imobilizacao", name: "Imobilização", level: 1 }] },
  "mamilos-doloridos": { type: "Ativa", activation: "Durante Imobilização válida", cost: "Não definido", duration: "Até o fim do próximo turno do alvo", prerequisites: [{ id: "quebra-de-defesa-parcial", name: "Quebra de Defesa Parcial", level: 1 }] },
  "quebra-de-defesa-completa": { type: "Passiva aplicada à contenção", activation: "Durante Imobilização mantida", duration: "Enquanto a contenção durar", prerequisites: [{ id: "mamilos-doloridos", name: "Mamilos Doloridos", level: 5 }] },
  "reflexos-de-combate": { type: "Passiva", activation: "Ao interpretar ameaça visível", prerequisites: [] },
  "aparo-de-maos-nuas": { type: "Resposta ativa", activation: "Resposta defensiva", cost: "5% do Vigor máximo", duration: "Uma tentativa", prerequisites: [{ id: "reflexos-de-combate", name: "Reflexos de Combate", level: 1 }] },
  "aparo-avancado": { type: "Passiva aplicada ao aparo", activation: "Ao vencer Aparo de Mãos Nuas", prerequisites: [{ id: "aparo-de-maos-nuas", name: "Aparo de Mãos Nuas", level: 5 }] },
  "aparar-o-aco": { type: "Resposta ativa", activation: "Resposta defensiva", cost: "8% do Vigor máximo", duration: "Uma tentativa", prerequisites: [{ id: "aparo-avancado", name: "Aparo Avançado", level: 5 }] },
  "punhos-de-chakra-aparar": { type: "Resposta ativa com Chakra", activation: "Durante o aparo", cost: "10% / 9% / 8% / 7% / 6% do Chakra máximo", duration: "Uma tentativa", prerequisites: [{ id: "aparar-o-aco", name: "Aparar o Aço", level: 5 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 3 }] },
  "aparar-projeteis": { type: "Resposta ativa", activation: "Resposta defensiva", cost: "8% do Vigor máximo", duration: "Uma ação de projéteis", prerequisites: [{ id: "punhos-de-chakra-aparar", name: "Punhos de Chakra: Aparar", level: 1 }] },
  "repelimento-continuo": { type: "Ativa sustentada", activation: "Ação bônus", cost: "Vigor pela manutenção", duration: "Enquanto sustentada", maintenance: "10% / 9% / 8% / 7% / 6% do Vigor máximo", concentration: "Sim", prerequisites: [{ id: "aparar-projeteis", name: "Aparar Projéteis", level: 5 }] },
  "repelimento-pesado": { type: "Resposta ativa com Chakra", activation: "Resposta defensiva", cost: "10% do Chakra máximo", duration: "Uma tentativa", prerequisites: [{ id: "aparar-projeteis", name: "Aparar Projéteis", level: 1 }] },
  "repelimento-de-ninjutsu": { type: "Resposta ativa com Chakra", activation: "Resposta defensiva", cost: "Pelo menos 50% do custo de Chakra do Jutsu", duration: "Uma tentativa", prerequisites: [{ id: "repelimento-pesado", name: "Repelimento Pesado", level: 3 }] },
  "estocada-e-perfuracao": { type: "Passiva", activation: "Integrada à estocada básica", prerequisites: [] },
  "agulhada": { type: "Passiva aplicada ao ataque", activation: "Declarada com um ataque corpo a corpo compatível", prerequisites: [{ id: "estocada-e-perfuracao", name: "Estocada e Perfuração", level: 5 }] },
  "estocada-distante": { type: "Passiva aplicada à estocada", activation: "Antes de uma estocada compatível", cost: "Movimento percorrido", duration: "Uma estocada", prerequisites: [{ id: "estocada-e-perfuracao", name: "Estocada e Perfuração", level: 3 }] },
  "guarda-basica": { type: "Resposta defensiva armada", activation: "Após a declaração do ataque e antes do dano", cost: "5% do Vigor máximo", duration: "Uma tentativa", prerequisites: [] },
  "ambidestria": { type: "Passiva", activation: "Integrada ao uso de armas empunhadas", prerequisites: [{ id: "guarda-basica", name: "Guarda Básica", level: 1 }] },
  "aparar-com-armas": { type: "Resposta defensiva armada", activation: "Após a declaração de um ataque corpo a corpo armado e antes do dano", cost: "5% do Vigor máximo", duration: "Uma tentativa", prerequisites: [{ id: "guarda-basica", name: "Guarda Básica", level: 4 }] },
  "passos-de-duelista": { type: "Passiva de reposicionamento", activation: "Após resolver uma defesa armada", cost: "Movimento, salvo benefício do estágio 3", duration: "Imediata", prerequisites: [{ id: "guarda-basica", name: "Guarda Básica", level: 1 }] },
  "cacetada": { type: "Ataque ativo", activation: "Ação ofensiva com extremidade contundente", cost: "5 Vigor adicionais", duration: "Um ataque", prerequisites: [{ id: "manuseio-de-haste", name: "Manuseio de Haste", level: 3 }] },
  "impulso-circular": { type: "Ação ofensiva em área", activation: "Ação principal", cost: "10 Vigor mais o custo normal da arma", duration: "Uma varredura", prerequisites: [{ id: "manuseio-de-haste", name: "Manuseio de Haste", level: 3 }] },
  "movimentos-de-corte": { type: "Fundamento passivo", activation: "Integrada ao uso de arma cortante", prerequisites: [] },
  "lamina-longa": { type: "Especialização passiva", activation: "Integrada ao uso de lâmina longa", prerequisites: [{ id: "movimentos-de-corte", name: "Movimentos de Corte", level: 2 }] },
  "lamina-pequena": { type: "Especialização passiva", activation: "Integrada ao uso de lâmina pequena", prerequisites: [{ id: "movimentos-de-corte", name: "Movimentos de Corte", level: 1 }] },
  "revestimento-de-chakra": { type: "Ativa sustentada", activation: "10 Chakra", cost: "10 Chakra", duration: "Enquanto sustentada", maintenance: "5 Chakra por turno", concentration: "Sim", prerequisites: [{ id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }] },
  "arremesso-com-chakra": { type: "Preparação ativa", activation: "Uma ação compatível de preparação", cost: "10 Chakra por conjunto", duration: "Até o projétil ser usado ou a cena terminar", prerequisites: [{ id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }] },
  "impulso-de-projetil": { type: "Passiva aplicada ao revestimento", activation: "Integrada ao Arremesso com Chakra", cost: "Sem custo adicional", duration: "Um lançamento", prerequisites: [{ id: "arremesso-com-chakra", name: "Arremesso com Chakra", level: 1 }] },
  "imbuicao-de-projetil": { type: "Aplicação elemental", activation: "Durante o revestimento", cost: "Definido pela propriedade aplicada", duration: "Até o projétil ser usado ou a cena terminar", prerequisites: [{ id: "impulso-de-projetil", name: "Impulso de Projétil", level: 1 }] },
  "arremessos-multiplos": { type: "Ação ofensiva múltipla", activation: "Ação principal", cost: "Munição declarada", duration: "Um arremesso", prerequisites: [] },
  "saraivada": { type: "Ação ofensiva em área", activation: "Ação principal", cost: "Munição declarada", duration: "Uma saraivada", prerequisites: [{ id: "arremessos-multiplos", name: "Arremessos Múltiplos", level: 3 }] }
};

const physicalSkillArticles = [
  {
    id: "estocada-e-perfuracao",
    name: "Estocada e Perfuração",
    category: "Skill · Físico · Bukijutsu · Estocadas",
    status: "Aprovada",
    summary: "Aprimora o dano de uma estocada básica executada com arma compatível.",
    facts: { "Estágios": "5", "Dano adicional": "+1 / +2 / +3 / +4 / +5", "Ativação": "Passiva" },
    sections: [
      ["Funcionamento", "Some o bônus do estágio ao dano de uma estocada básica compatível, uma vez por ataque."],
      ["Limites", "Uma técnica com vários impactos não repete o bônus em cada impacto. O bônus não transforma corte, pancada ou arremesso em estocada e não concede ataque adicional."],
      ["Exemplo", "Uma estocada básica causaria 12 de dano. No estágio 3, ela causa 15 antes das mitigações aplicáveis."]
    ],
    related: ["agulhada", "estocada-distante"]
  },
  {
    id: "agulhada",
    name: "Agulhada",
    category: "Skill · Físico · Bukijutsu · Estocadas",
    status: "Aprovada",
    summary: "Encontra frestas na proteção com uma senbon ou agulha usada em combate corpo a corpo.",
    facts: { "Estágios": "5", "Mitigação ignorada": "1 / 2 / 3 / 4 / 5 pontos", "Arma": "Senbon ou agulha compatível" },
    sections: [
      ["Como usar", "Declare Agulhada junto de um ataque corpo a corpo com uma senbon ou agulha empunhada. Resolva o ataque normalmente. Se acertar, antes de calcular o dano, reduza a mitigação física numérica e compatível do alvo pelo valor do estágio; somente o restante da mitigação é aplicado."],
      ["O que é compatível", "A Skill atua contra proteção física que a ponta poderia atravessar por uma fresta ou ponto vulnerável. Não atravessa barreira absoluta, intangibilidade, imunidade, cobertura total ou proteção energética sem uma regra específica que permita isso."],
      ["Exemplo numérico", "O ataque causaria 12 e o alvo possui 5 pontos de mitigação física compatível. Agulhada 3 ignora 3 desses pontos: apenas 2 são aplicados, e o alvo recebe 10 de dano. Se a mitigação fosse 2, a Skill ignoraria somente 2; o ponto restante não viraria dano adicional."],
      ["Limites", "Não concede ataque adicional, veneno gratuito ou aplicação automática de substância. Percentuais de redução não são diminuídos por esta Skill, salvo quando outra regra disser expressamente que são perfuráveis."]
    ],
    related: ["estocada-e-perfuracao"]
  },
  {
    id: "estocada-distante",
    name: "Estocada Distante",
    category: "Skill · Físico · Bukijutsu · Armas de haste longa",
    status: "Aprovada",
    summary: "Permite avançar em linha reta antes de uma estocada com arma de haste longa.",
    facts: { "Estágios": "5", "Avanço máximo": "1 / 1 / 2 / 2 / 3 casas", "Custo": "Movimento normal" },
    sections: [
      ["Funcionamento", "Antes da estocada, avance em linha reta até o limite do estágio, pagando o movimento normalmente. O avanço e a estocada formam a mesma declaração, mas não concedem ação ofensiva adicional."],
      ["Estágios", "Nível 1: 1 casa. Nível 2: 1 casa. Nível 3: 2 casas. Nível 4: 2 casas. Nível 5: 3 casas e a primeira casa desse avanço não consome movimento."],
      ["Regras fixas", "Exige trajetória livre, arma de haste longa compatível e término do avanço dentro do alcance válido da estocada. Não atravessa obstáculos, não faz curvas e não concede uma segunda estocada."],
      ["Exemplo", "No nível 3, o personagem pode avançar até duas casas em linha reta, pagar essas duas casas de movimento e então executar sua estocada normal."]
    ],
    related: ["estocada-e-perfuracao"]
  },
  {
    id: "guarda-basica",
    name: "Guarda Básica",
    category: "Skill · Físico · Bukijutsu · Defesa Armada",
    status: "Aprovada",
    summary: "Usa uma arma empunhada para interceptar um ataque corpo a corpo compatível.",
    facts: { "Estágios": "5", "Custo": "5% do Vigor máximo", "Redução em acerto pleno": "5% / 10% / 15% / 20% / 25%" },
    sections: [
      ["Como usar", "Depois que o ataque for declarado contra você e antes do dano, gaste uma resposta defensiva e 5% do seu Vigor máximo. Você precisa estar consciente do ataque, empunhar uma arma capaz de interceptá-lo e possuir espaço para colocar essa arma na linha do golpe. Compare os atributos e as Skills pertinentes do atacante e do defensor."],
      ["Resultado", "Use uma resposta válida. Calcule a margem como TEC do atacante menos TEC do defensor, com os ajustes aplicáveis. Margem −2 ou menor bloqueia. De −1 a +1, o raspão causa 50% do dano-base uma vez. Margem +2 ou maior é acerto pleno e a resposta reduz 5% / 10% / 15% / 20% / 25% conforme o estágio. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Exemplo numérico", "Dano-base 40. Margem +1 deixa 20 antes das proteções independentes. Margem +2 com Guarda Básica 3 deixa 34 antes delas."],
      ["Limites", "Não concede resposta extra, contra-ataque ou desarme. Não bloqueia automaticamente efeitos de área, gases, ataques envolventes, energia contínua ou algo grande demais para a arma interceptar; esses casos exigem uma capacidade apropriada."]
    ],
    related: ["ambidestria"]
  },
  {
    id: "ambidestria",
    name: "Ambidestria",
    category: "Skill · Físico · Bukijutsu · Defesa Armada",
    status: "Aprovada",
    summary: "Desenvolve o uso equivalente das duas mãos sem conceder ações adicionais.",
    facts: { "Estágios": "5", "Ataques adicionais": "Não", "Respostas adicionais": "Não" },
    sections: [
      ["Estágios", "Nível 1: troque a mão principal sem custo. Nível 2: use Guarda Básica com a mão secundária. Nível 3: ataque normalmente com qualquer mão. Nível 4: responda com qualquer arma empunhada. Nível 5: remova a penalidade básica de empunhadura dupla."],
      ["Limites", "A Skill não concede ataque, resposta ou ação extra. Cada arma ainda precisa ser compatível com a ação declarada, e os custos de cada técnica continuam sendo pagos normalmente."],
      ["Exemplo", "No nível 4, um personagem com espada e adaga pode escolher qual delas fará uma resposta disponível. Isso não cria uma segunda resposta na mesma oportunidade."]
    ],
    related: ["guarda-basica"]
  },
  {
    id: "aparar-com-armas",
    name: "Aparar com Armas",
    category: "Skill · Físico · Bukijutsu · Defesa Armada",
    status: "Aprovada",
    summary: "Desvia um ataque corpo a corpo armado com uma arma fisicamente compatível.",
    facts: { "Estágios": "5", "Custo": "5% do Vigor máximo", "Redução em acerto pleno": "10% / 20% / 30% / 40% / 50%" },
    sections: [
      ["Funcionamento", "Use uma resposta válida. Calcule a margem como TEC do atacante menos TEC do defensor, com os ajustes aplicáveis. Margem −2 ou menor desvia. De −1 a +1, o raspão causa 50% do dano-base. Em margem 0, esta perk substitui os 50% por 25%. Em +2 ou maior, reduza o acerto pleno em 10% / 20% / 30% / 40% / 50% conforme o estágio. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Compatibilidade", "A arma usada precisa alcançar e suportar o contato necessário para desviar o golpe. Ataques envolventes, de área, gasosos, contínuos ou grandes demais exigem outra capacidade."],
      ["Limites", "Não concede resposta adicional, contra-ataque ou desarme. Arredonde a redução para baixo e depois aplique as demais mitigações cabíveis."],
      ["Exemplo", "Dano-base 40. Margem 0 causa 10, margem +1 causa 20, e margem +2 no estágio 3 deixa 28 antes das proteções independentes."]
    ],
    related: ["guarda-basica", "passos-de-duelista"]
  },
  {
    id: "passos-de-duelista",
    name: "Passos de Duelista",
    category: "Skill · Físico · Bukijutsu · Defesa Armada",
    status: "Aprovada",
    summary: "Transforma a resolução de uma defesa armada em reposicionamento controlado.",
    facts: { "Estágios": "5", "Distância máxima": "1 / 1 / 1 / 2 / 2 casas", "Movimento gratuito": "Primeira casa no estágio 3, uma vez por rodada" },
    sections: [
      ["Estágios", "Nível 1: após vencer uma defesa armada, reposicione uma casa pagando movimento. Nível 2: também em empate. Nível 3: uma vez por rodada, a primeira casa não custa movimento. Nível 4: após vitória, reposicione até duas casas. Nível 5: empate ou derrota também permite até duas casas, se você permanecer consciente e livre."],
      ["Ordem da resolução", "Primeiro resolva acerto, dano e demais efeitos do ataque; somente depois faça o reposicionamento. O deslocamento não evita retroativamente o golpe."],
      ["Exemplo", "No estágio 4, o defensor vence Guarda Básica e, depois de resolver o ataque, recua duas casas livres pagando movimento. Se o golpe o derrubasse apesar da defesa, ele não poderia realizar esse reposicionamento."],
      ["Limites", "Exige destino livre e trajetória válida. Não concede nova defesa, ataque, resposta ou movimento além do indicado."]
    ],
    related: ["guarda-basica", "aparar-com-armas"]
  },
  {
    id: "cacetada",
    name: "Cacetada",
    category: "Skill · Físico · Bukijutsu · Armas de Haste",
    status: "Aprovada",
    summary: "Concentra o impacto de uma extremidade contundente de haste em um único ataque.",
    facts: { "Estágios": "5", "Dano adicional": "+2 / +4 / +6 / +8 / +10", "Custo adicional": "5 Vigor" },
    sections: [
      ["Funcionamento", "Declare antes do ataque, pague 5 Vigor adicionais e use uma extremidade contundente compatível. Se acertar, some o bônus do estágio uma vez ao dano físico."],
      ["Limites", "Não perfura armadura, arremessa o alvo, quebra equipamento ou repete o bônus em múltiplos impactos. Essas funções dependem de outras capacidades."],
      ["Exemplo", "Uma haste causaria 14 de dano. Cacetada 4 acrescenta 8, totalizando 22 antes das mitigações aplicáveis."]
    ],
    related: ["manuseio-de-haste", "impulso-circular"]
  },
  {
    id: "impulso-circular",
    name: "Impulso Circular",
    category: "Skill · Físico · Bukijutsu · Armas de Haste",
    status: "Aprovada",
    summary: "Executa uma varredura com haste leve contra uma faixa de casas adjacentes.",
    facts: { "Estágios": "5", "Casas ameaçadas": "2 / 2 / 3 / 3 / 4", "Custo": "10 Vigor mais custo normal da arma" },
    sections: [
      ["Funcionamento", "Use uma ação principal e escolha casas adjacentes e conectadas dentro do limite do estágio. Faça uma única ação ofensiva; cada ocupante dessas casas resolve sua própria defesa."],
      ["Espaço", "A rotação exige trajetória livre para a haste. Parede, aliado, obstáculo ou espaço estreito pode remover casas da varredura ou impedir a execução."],
      ["Exemplo", "No estágio 3, escolha três casas adjacentes e conectadas. Dois inimigos e um aliado ocupam essas casas: cada um resolve a própria defesa, pois a varredura não distingue aliados."],
      ["Limites", "Exige haste leve compatível. O custo normal da arma é pago uma vez, não por alvo. A Skill não concede ataques adicionais e não permite atingir novamente o mesmo alvo na mesma varredura."]
    ],
    related: ["manuseio-de-haste", "cacetada"]
  },
  {
    id: "movimentos-de-corte",
    name: "Movimentos de Corte",
    category: "Skill · Físico · Bukijutsu · Lâminas",
    status: "Aprovada",
    summary: "Ensina os fundamentos compartilhados por armas cortantes sem substituir as propriedades da arma.",
    facts: { "Dano": "Definido pela arma", "Alcance": "Definido pela arma", "Função": "Fundamento técnico" },
    sections: [
      ["Papel na árvore", "Movimentos de Corte é o fundamento geral. Ele organiza postura, linha de corte, empunhadura e retorno à guarda. Depois dele, o jogador escolhe entre Lâmina Longa e Lâmina Pequena."],
      ["Regra de dano", "A Skill não cria bônus genérico de dano. Material, tamanho, fio, qualidade e dano pertencem à ficha da arma. As especializações alteram a forma de usar essa arma."],
      ["Estado da revisão", "A função do nó está aprovada. Os cinco estágios mecânicos ainda serão definidos antes da publicação como Skill comprável."]
    ],
    related: ["lamina-longa", "lamina-pequena"]
  },
  {
    id: "lamina-longa",
    name: "Lâmina Longa",
    category: "Skill · Físico · Bukijutsu · Lâminas",
    status: "Aprovada",
    summary: "Especialização em alcance, guarda e espaço de manobra com lâminas longas.",
    facts: { "Dano": "Definido pela arma", "Identidade": "Alcance e controle de espaço", "Exemplos": "Katana, espada longa e equivalentes" },
    sections: [
      ["Função", "Lâmina Longa trabalha alcance, guarda, medida contra o adversário e o espaço necessário para completar um corte. Ela não recebe dano artificial apenas por ser longa."],
      ["Espaço necessário", "Paredes, aliados, corredores estreitos e outros obstáculos podem limitar determinados movimentos. O alcance efetivo continua sendo o registrado na ficha da arma."],
      ["Comparação", "A escolha por Lâmina Longa favorece controle de distância e pressão de espaço. Lâmina Pequena favorece saque, troca de mão e combate apertado. Nenhuma deve ser uma melhoria absoluta da outra."],
      ["Estado da revisão", "A identidade está aprovada. Os cinco estágios serão definidos separadamente."]
    ],
    related: ["movimentos-de-corte", "lamina-pequena"]
  },
  {
    id: "lamina-pequena",
    name: "Lâmina Pequena",
    category: "Skill · Físico · Bukijutsu · Lâminas",
    status: "Aprovada",
    summary: "Especialização em saque, troca de mão e uso de lâminas em espaços apertados.",
    facts: { "Dano": "Definido pela arma", "Identidade": "Manuseio e curta distância", "Exemplos": "Faca, kunai, espada curta e equivalentes" },
    sections: [
      ["Função", "Lâmina Pequena trabalha preparação rápida, mudança de mão e combate em locais onde uma arma longa não possui espaço para completar seu movimento."],
      ["Sem bônus automático", "Ser pequena não concede ataque extra, perfuração, ocultação, veneno ou crítico. Cada uma dessas capacidades precisa de regra própria."],
      ["Comparação", "A escolha por Lâmina Pequena favorece liberdade de manuseio e combate apertado. Lâmina Longa favorece alcance e controle de espaço. O dano de ambas vem da ficha da arma."],
      ["Estado da revisão", "A identidade está aprovada. Os cinco estágios serão definidos separadamente."]
    ],
    related: ["movimentos-de-corte", "lamina-longa"]
  },
  {
    id: "revestimento-de-chakra",
    name: "Revestimento de Chakra",
    category: "Skill · Físico · Bukijutsu · Chakra",
    status: "Aprovada",
    summary: "Mantém uma camada de Chakra sobre uma arma e acrescenta dano energético ao acerto.",
    facts: { "Estágios": "5", "Bônus neutro": "+2 / +4 / +6 / +8 / +10", "Ativação": "10 Chakra", "Manutenção": "5 Chakra por turno" },
    sections: [
      ["Funcionamento", "Enquanto sustentar o revestimento, some o bônus do estágio uma vez ao dano de um acerto compatível. A arma passa a interagir como arma revestida de Chakra, mas não se torna indestrutível."],
      ["Relação elemental", "Quando uma característica elemental for aplicada por uma capacidade compatível, somente o bônus do Revestimento é modificado: em desvantagem, −50% (1/2/3/4/5); em relação neutra, 2/4/6/8/10; em vantagem, +50% (3/6/9/12/15)."],
      ["Exemplo", "Uma espada causa 20 e possui Revestimento 3. Neutro: 26. Com vantagem elemental: 29. Com desvantagem: 23. O dano físico de 20 nunca muda pela relação do Revestimento."],
      ["Limites", "Não aumenta crítico, não altera sozinho o alcance e não fornece elemento. A aplicação elemental depende de Atribuição de Característica e do domínio real daquela natureza."]
    ],
    related: ["atribuicao-de-caracteristica", "fluxo-de-chakra"]
  },
  {
    id: "arremesso-com-chakra",
    name: "Arremesso com Chakra",
    category: "Skill · Físico · Shurikenjutsu · Chakra",
    status: "Aprovada",
    summary: "Prepara vários projéteis como condutores de Chakra por um único custo.",
    facts: { "Estágios": "5", "Projéteis revestidos": "2 / 4 / 6 / 8 / 10", "Custo": "10 Chakra pelo conjunto" },
    sections: [
      ["Funcionamento", "Pague 10 Chakra uma única vez e revista até o limite do estágio entre os projéteis que possui e consegue preparar na mesma ação. O revestimento permanece até o projétil ser usado ou a cena terminar."],
      ["Chakra comum", "O revestimento comum transforma o projétil em condutor de Chakra. Isso permite interação com efeitos que exijam Chakra e habilita Impulso de Projétil e Imbuição de Projétil, mas não aumenta o dano sozinho."],
      ["Exemplo", "No estágio 3, pague 10 Chakra para preparar até seis kunais. Usar apenas quatro não devolve parte do custo; as duas restantes continuam disponíveis para outra preparação."],
      ["Limites", "Não cria munição, não arremessa os itens automaticamente e não concede elemento. Somente projéteis realmente revestidos podem receber as evoluções deste ramo."]
    ],
    related: ["impulso-de-projetil", "imbuicao-de-projetil", "fluxo-de-chakra"]
  },
  {
    id: "impulso-de-projetil",
    name: "Impulso de Projétil",
    category: "Skill · Físico · Shurikenjutsu · Chakra",
    status: "Aprovada",
    summary: "Transforma o revestimento comum em impulso de impacto sem uma segunda cobrança de Chakra.",
    facts: { "Estágios": "5", "Dano adicional": "+2 / +4 / +6 / +8 / +10", "Custo adicional": "Nenhum" },
    sections: [
      ["Funcionamento", "Ao lançar um projétil preparado por Arremesso com Chakra, some o bônus do estágio uma vez ao impacto. O custo de 10 Chakra já foi pago na preparação do conjunto."],
      ["Limites", "Não aumenta quantidade, precisão ou alcance. Sem Arremesso com Chakra ativo naquele projétil, Impulso não produz efeito."],
      ["Exemplo", "Uma kunai causa 8 de dano e foi preparada por Arremesso com Chakra. Impulso 3 acrescenta 6, totalizando 14 antes das mitigações. Nenhum Chakra adicional é cobrado no lançamento."],
      ["Arremessos múltiplos", "Quando vários projéteis atingirem o mesmo alvo, o primeiro causa dano integral e os posteriores seguem a redução de Arremessos Múltiplos, incluindo o bônus de Impulso."]
    ],
    related: ["arremesso-com-chakra", "imbuicao-de-projetil"]
  },
  {
    id: "imbuicao-de-projetil",
    name: "Imbuição de Projétil",
    category: "Skill · Físico · Shurikenjutsu · Chakra",
    status: "Estrutura aprovada · efeitos dependem da árvore Elemental",
    summary: "Transmite ao projétil revestido uma natureza ou propriedade que o personagem realmente domine.",
    facts: { "Estágios": "5", "Rank máximo": "E / D / C / B / A", "Concede elemento": "Não" },
    sections: [
      ["Funcionamento", "Cada estágio permite transmitir uma propriedade de até Rank E, D, C, B ou A. A propriedade, seu custo e suas condições vêm da árvore ou técnica que a concedeu."],
      ["Relação elemental", "Vantagem dá +50% e desvantagem dá −50% somente ao componente elemental definido pela propriedade. O dano físico do projétil não muda por essa relação."],
      ["Exemplo", "No estágio 2, uma kunai revestida pode receber uma propriedade compatível de até Rank D que o usuário já domine. Se ele não conhece uma propriedade transmissível, o estágio não inventa uma para ele."],
      ["Limites", "A Skill não ensina elementos e não cria automaticamente queimadura, paralisia, corte ou outro estado. A quantidade continua limitada pelas demais Skills."]
    ],
    related: ["arremesso-com-chakra", "impulso-de-projetil"]
  },
  {
    id: "arremessos-multiplos",
    name: "Arremessos Múltiplos",
    category: "Skill · Físico · Shurikenjutsu · Volume",
    status: "Aprovada",
    summary: "Distribui vários projéteis em uma única ação ofensiva, consumindo munição real.",
    facts: { "Estágios": "5", "Projéteis totais": "2 / 4 / 8 / 10 / 12", "Quantidade por mão": "Não" },
    sections: [
      ["Funcionamento", "Declare todos os projéteis e sua distribuição antes do ataque. O limite é total, não por mão. Cada alvo resolve uma defesa contra o conjunto direcionado a ele."],
      ["Dano concentrado", "Contra o mesmo alvo, o primeiro projétil que acertar causa dano final integral. Cada projétil adicional que acertar esse alvo causa 50% do próprio dano final, arredondando para baixo."],
      ["Alvos diferentes", "Cada alvo possui seu próprio primeiro projétil integral. Dividir o arremesso não concede precisão, munição, Chakra ou ações adicionais."],
      ["Exemplo", "Três projéteis causariam 12 cada contra um alvo. Se todos acertarem, cause 12 + 6 + 6 = 24."]
    ],
    related: ["saraivada"]
  },
  {
    id: "saraivada",
    name: "Saraivada",
    category: "Skill · Físico · Shurikenjutsu · Volume",
    status: "Aprovada",
    summary: "Converte Arremessos Múltiplos em cobertura de uma área frontal.",
    facts: { "Estágios": "5", "Pré-requisito": "Arremessos Múltiplos 3", "Área máxima": "1 / 2 / 3 / 4 / 5 casas", "Forma": "Cone frontal compacto", "Munição gratuita": "Não" },
    sections: [
      ["O que a Skill faz", "Saraivada troca a concentração de Arremessos Múltiplos por cobertura de terreno. Em uma ação principal, o usuário lança vários projéteis para ameaçar simultaneamente um conjunto de casas à sua frente. Ela não aumenta o dano de cada projétil e não permite concentrar vários acertos no mesmo alvo."],
      ["1. Escolha da direção", "Escolha uma das direções válidas do mapa. A ponta do cone sempre começa na casa imediatamente à frente do usuário. O modelo pode ser girado para acompanhar a direção escolhida e pode ser espelhado para a esquerda ou para a direita."],
      ["2. Escolha das casas", "Use o modelo visual do seu estágio. No nível 1, ameace a casa frontal central. No 2, acrescente uma casa lateral da primeira fileira. No 3, complete as três casas da primeira fileira. No 4, acrescente a casa central da segunda fileira. No 5, acrescente uma das laterais da segunda fileira. Os modelos dos níveis 2 e 5 podem ser espelhados. Você pode retirar casas externas do modelo para gastar menos munição, mas a casa frontal central e a continuidade da área precisam ser preservadas."],
      ["3. Gasto de munição", "Declare e consuma exatamente um projétil para cada casa ameaçada. Uma Saraivada de quatro casas gasta quatro projéteis. Usar mais projéteis na mesma casa não causa acertos adicionais; os projéteis que não forem declarados permanecem no inventário."],
      ["4. Alvos e defesa", "Cada criatura que estiver numa casa ameaçada faz uma defesa própria contra a Saraivada. Em sucesso do ataque, ela recebe uma vez o dano e os efeitos de um dos projéteis declarados para sua casa. Em defesa completa, não recebe dano. Empates e defesas parciais seguem a regra defensiva utilizada."],
      ["5. Dano", "Cada alvo pode ser atingido no máximo uma vez pela mesma Saraivada. Portanto, não aplique a sequência de dano integral mais 50% de Arremessos Múltiplos: essa regra existe apenas quando vários projéteis são concentrados no mesmo alvo."],
      ["6. Cobertura e obstáculos", "Cobertura parcial participa normalmente do confronto. Parede, cobertura total ou obstáculo sólido tornam a casa protegida inválida e bloqueiam as casas que estejam diretamente atrás na mesma trajetória. O usuário deve redesenhar a área usando somente casas alcançáveis."],
      ["7. Aliados e casas vazias", "A Saraivada não distingue aliados de inimigos. Qualquer criatura numa casa ameaçada precisa se defender. Uma casa vazia ainda consome seu projétil, pois a função da Skill é cobrir aquela parte do terreno."],
      ["Exemplo completo", "Saraivada 4 permite até quatro casas. O usuário escolhe a direção norte, usa o modelo de três casas na primeira fileira e uma casa central na segunda, e declara quatro kunais. Há dois inimigos, um aliado e uma casa vazia na área. As três criaturas fazem defesas separadas; a casa vazia não recebe teste, mas sua kunai também é consumida. Mesmo que um inimigo seja grande, ele só pode sofrer um acerto dessa Saraivada."],
      ["O que não permite", "Não faz curva, não atinge casas atrás do usuário, não seleciona apenas inimigos, não repete dano no mesmo alvo, não cria munição e não muda de direção depois da declaração. Para concentrar vários projéteis em um único alvo, use Arremessos Múltiplos em vez de Saraivada."]
    ],
    areaDiagram: {
      title: "Exemplos fiéis de formação",
      description: "▲ é o usuário e as casas laranjas recebem exatamente um projétil cada. Os modelos podem ser girados e, nos níveis 2 e 5, espelhados. O jogador pode escolher menos casas que o máximo do estágio.",
      stages: [
        { level: 1, hits: 1, columns: 3, cells: ["empty","hit","empty", "empty","origin","empty"] },
        { level: 2, hits: 2, columns: 3, cells: ["hit","hit","empty", "empty","origin","empty"] },
        { level: 3, hits: 3, columns: 3, cells: ["hit","hit","hit", "empty","origin","empty"] },
        { level: 4, hits: 4, columns: 3, cells: ["empty","hit","empty", "hit","hit","hit", "empty","origin","empty"] },
        { level: 5, hits: 5, columns: 3, cells: ["hit","hit","empty", "hit","hit","hit", "empty","origin","empty"] }
      ]
    },
    related: ["arremessos-multiplos"]
  },
  {
    id: "reforco-muscular",
    name: "Reforço Muscular",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Reduz uma vez o custo de Vigor de cada movimento físico elegível.",
    facts: { "Estágios": "5", "Redução": "1 / 2 / 3 / 4 / 5 Vigor", "Custo mínimo": "Zero" },
    sections: [
      ["Funcionamento", "Aplique a redução uma vez por movimento físico elegível pago em Vigor. Não aplique por casa, impacto, ataque, técnica ou jutsu, nem ao Vigor usado no lugar de Chakra."],
      ["Exemplo", "Uma corrida custa 8 Vigor. No estágio 3, custa 5. Se a corrida atravessa quatro casas, o desconto continua sendo 3 no total, não 3 por casa."],
      ["Quando não funciona", "Um golpe custa Vigor, mas é um ataque e não um movimento elegível; Reforço Muscular não reduz esse custo."]
    ], related: ["salto-aprimorado"]
  },
  {
    id: "salto-aprimorado",
    name: "Salto Aprimorado",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Amplia um salto horizontal ou vertical sem conceder uma segunda oportunidade de movimento.",
    facts: { "Estágios": "5", "Horizontal": "+1 / +1 / +2 / +2 / +3 casas", "Vertical": "— / +1 / +1 / +2 / +2 casas" },
    sections: [
      ["Funcionamento", "Escolha o bônus horizontal ou vertical; eles não se somam. Exige trajetória livre e destino válido e paga Vigor pela distância real. No estágio 5, pague metade do custo, arredondando para cima."],
      ["Exemplo", "No estágio 4, um salto comum de duas casas pode chegar a quatro casas horizontais ou ganhar duas casas verticais, nunca ambos no mesmo salto."],
      ["Quando não funciona", "A Skill não atravessa teto, parede ou destino sem apoio e não acumula outro aumento de distância no mesmo salto."]
    ], related: ["reforco-muscular"]
  },
  {
    id: "treinamento-de-mensageiro",
    name: "Treinamento de Mensageiro",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Reduz o tempo de uma viagem prolongada quando o trecho é sustentado por um bentô compatível.",
    facts: { "Estágios": "5", "Redução de tempo": "10% / 20% / 30% / 40% / 50%", "Bentô obrigatório": "Sim" },
    sections: [
      ["Funcionamento", "Consuma um bentô de viagem compatível para ativar a redução no trecho. O treinamento reduz tempo; o bentô fornece autonomia. Não aumenta movimento em combate nem reduz alimentação, descanso ou Vigor."],
      ["Exemplo", "Uma rota de dez horas com bentô compatível leva sete horas no estágio 3."],
      ["Quando não funciona", "Sem bentô de viagem, a Skill não é ativada, ainda que o personagem conheça perfeitamente a rota."]
    ], related: ["folego-de-mensageiro"]
  },
  {
    id: "consumo-otimizado",
    name: "Consumo Otimizado",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Aumenta a recuperação numérica de um consumível benéfico ingerido.",
    facts: { "Estágios": "5", "Aumento": "5% / 10% / 15% / 20% / 25%", "Arredondamento": "Para baixo" },
    sections: [
      ["Funcionamento", "Aplique uma vez por item somente à recuperação numérica. Não aumenta dano, bônus de combate, duração, veneno ou efeitos negativos e não multiplica outros bônus."],
      ["Exemplo", "Um item recupera 50 HP. No estágio 3, 15% de 50 são 7,5, arredondados para 7: recuperação total de 57 HP."],
      ["Quando não funciona", "Um veneno ingerido não fica mais forte e um bônus temporário de ataque não aumenta."]
    ], related: []
  },
  {
    id: "folego-de-mensageiro",
    name: "Fôlego de Mensageiro",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Faz um bentô de viagem render como o rank seguinte somente para autonomia.",
    facts: { "Estágios": "5", "Progressão": "E→D / D→C / C→B / B→A / A→S", "Uso": "Um bentô por trecho" },
    sections: [
      ["Funcionamento", "A equivalência muda apenas a autonomia do trecho. Não altera o rank real do item, velocidade, cura ou Vigor recuperado."],
      ["Exemplo", "No estágio 2, um bentô rank D sustenta a mesma distância de viagem prevista para um rank C, mas conserva todos os demais valores do rank D."],
      ["Quando não funciona", "Não se aplica a perseguições resolvidas em casas por turno."]
    ], related: ["treinamento-de-mensageiro"]
  },
  {
    id: "resistencia-corporal",
    name: "Resistência Corporal",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Mitiga passivamente cada impacto físico recebido.",
    facts: { "Estágios": "5", "Mitigação": "2 / 4 / 6 / 8 / 10 HP por impacto", "Ativação": "Passiva" },
    sections: [
      ["Funcionamento", "Reduza cada impacto físico conforme o estágio, inclusive um golpe físico reforçado por Jutsu. Some à proteção física compatível até o teto da regra geral, normalmente 50% do impacto. Fogo direto, veneno e doença ficam fora."],
      ["Exemplo", "No estágio 3, dois golpes de 10 causam 5 HP cada pelo teto geral de 50%, embora o estágio ofereça até 6 de redução por impacto."],
      ["Quando não funciona", "Uma nuvem venenosa causa seu efeito normalmente porque não é impacto físico."]
    ], related: ["resistencia-de-aco", "pele-de-chakra"]
  },
  {
    id: "levantamento-de-peso",
    name: "Levantamento de Peso",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Amplia o limite normal para erguer ou sustentar objetos.",
    facts: { "Estágios": "5", "Aumento": "10% / 20% / 30% / 40% / 50%", "Arredondamento": "Para baixo" },
    sections: [
      ["Carga-base", "Carga normal = 50% do peso corporal + 1 kg para cada 2 pontos completos de FOR. A Skill aumenta essa referência apenas para erguer e sustentar objetos."],
      ["Exemplo", "Com 70 kg e FOR 30, a base é 35 + 15 = 50 kg. No estágio 3, o limite para erguer ou sustentar é 65 kg."],
      ["Limites", "Não aumenta carga de viagem, FOR, dano, agarrão nem capacidade de usar uma mão."]
    ], related: []
  },
  {
    id: "estamina-olimpica",
    name: "Estamina Olímpica",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Reduz o Vigor gasto em deslocamento prolongado fora de combate.",
    facts: { "Estágios": "5", "Redução": "5% / 10% / 15% / 20% / 25%", "Acúmulo equivalente": "Não" },
    sections: [
      ["Funcionamento", "Aplique somente a deslocamento prolongado fora de combate. Não vale para jutsu e, diante de outro desconto equivalente, use apenas o maior."],
      ["Exemplo", "Um trecho cobra 80 Vigor. No estágio 4, reduza 20%, ou 16, pagando 64 Vigor."],
      ["Quando não funciona", "Correr três casas durante um turno de combate não é deslocamento prolongado desta Skill."]
    ], related: ["treinamento-de-mensageiro"]
  },
  {
    id: "regeneracao-basica",
    name: "Regeneração Básica",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Converte Chakra em recuperação de HP durante uma ação de concentração.",
    facts: { "Estágios": "5", "Cura": "5% do HP máximo", "Custo de Chakra": "18% / 16% / 14% / 12% / 10% do máximo" },
    sections: [
      ["Funcionamento", "Use uma ação de concentração. Recupera HP e ferimentos superficiais, mas não encerra sangramento profundo, veneno, doença, queimadura grave ou dano a órgão. Não funciona com outra concentração."],
      ["Exemplo", "Com 400 HP e 200 Chakra no estágio 3, recupere 20 HP e gaste 28 Chakra."],
      ["Interrupção", "Se a concentração for quebrada, aplique a regra-base de concentração; o efeito não conclui automaticamente."]
    ], related: ["recuperacao-de-folego", "pele-de-chakra"]
  },
  {
    id: "vitalidade-continua",
    name: "Vitalidade Contínua",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Recupera HP ao final de um turno transcorrido sem novo dano.",
    facts: { "Estágios": "5", "Recuperação": "1% / 2% / 3% / 4% / 5% do HP máximo", "Uso fora de combate": "Pendente da escala temporal" },
    sections: [
      ["Funcionamento", "Ao fim do turno, recupere HP se não recebeu dano desde o fim do turno anterior. Veneno, doença, sangramento, queimadura ou maldição suspendem o efeito."],
      ["Exemplo", "Com 300 HP no estágio 2, um turno válido recupera 6 HP."],
      ["Quando não funciona", "Se um sangramento causar dano durante o intervalo, não há recuperação naquele turno."]
    ], related: ["regeneracao-basica"]
  },
  {
    id: "recuperacao-de-folego",
    name: "Recuperação de Fôlego",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Troca uma ação principal inteira e Chakra por recuperação de Vigor.",
    facts: { "Estágios": "5", "Custo de Chakra": "14% / 13% / 12% / 11% / 10%", "Recuperação de Vigor": "11% / 12% / 13% / 14% / 15%" },
    sections: [
      ["Funcionamento", "Declare no começo do turno e permaneça sem atacar, usar jutsu ou deslocar-se. Se concluir a concentração, pague Chakra e recupere Vigor, sempre arredondando para baixo."],
      ["Exemplo", "No estágio 3, com 100 Chakra máximo e 200 Vigor máximo, gaste 12 Chakra e recupere 26 Vigor. Em 185/200, chega a 200 e ainda paga todo o custo."],
      ["Interrupção", "Se a concentração for interrompida antes do fim, não paga Chakra nem recupera Vigor."]
    ], related: ["regeneracao-basica", "pele-de-chakra"]
  },
  {
    id: "resistencia-de-aco",
    name: "Resistência de Aço",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Permite preservar concentração e postura diante de dano direto limitado.",
    facts: { "Estágios": "5", "Limite pós-mitigação": "5 / 10 / 15 / 20 / 25 HP", "Reduz dano": "Não" },
    sections: [
      ["Funcionamento", "Compare o dano que realmente chegou ao HP depois das mitigações. Dentro do limite, o dano sozinho não quebra concentração nem postura; o HP ainda é perdido."],
      ["Exemplo", "No estágio 2, receber 8 HP após todas as reduções não quebra uma concentração por dano somente. Receber 11 ultrapassa o limite."],
      ["Limites", "Empurrão, arremesso, queda e controles expressos continuam sendo resolvidos normalmente."]
    ], related: ["resistencia-corporal", "pele-de-chakra"]
  },
  {
    id: "pele-de-chakra",
    name: "Pele de Chakra",
    category: "Skill · Físico · Aprimoramentos Físicos",
    status: "Aprovada",
    summary: "Sustenta uma camada de Chakra que reduz o primeiro dano direto de cada rodada.",
    facts: { "Estágios": "5", "Ativação": "Ação principal e 10 Chakra", "Manutenção": "5 Chakra por turno", "Mitigação": "2 / 4 / 6 / 8 / 10 HP" },
    sections: [
      ["Funcionamento", "Enquanto concentrado, reduza somente o primeiro dano direto recebido na rodada. A manutenção não consome ação, mas outra concentração é incompatível."],
      ["Exemplo", "No estágio 3, um primeiro golpe de 14 é reduzido em 6 e causa 8 HP. Um segundo golpe na mesma rodada não recebe essa redução."],
      ["Quebra de concentração", "Perder a concentração encerra apenas a Pele; não remove o turno por si só. Atordoamento, inconsciência e condições semelhantes possuem consequências próprias."],
      ["Interação", "Se os 8 HP do exemplo estiverem dentro do limite de Resistência de Aço, o dano pode não romper a concentração, embora a mitigação daquela rodada já tenha sido usada."]
    ], related: ["resistencia-de-aco", "regeneracao-basica", "recuperacao-de-folego"]
  },
  {
    id: "imobilizacao-dolorosa",
    name: "Imobilização Dolorosa",
    category: "Skill · Físico · Movimentação Ofensiva · Imobilização",
    status: "Aprovada",
    summary: "Converte uma contenção válida em pressão dolorosa por meio de uma ação bônus.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Imobilização 1",
      "Ação": "Ação bônus",
      "Custo": "10 Vigor por aplicação",
      "Dano por estágio": "2 / 4 / 6 / 8 / 10"
    },
    sections: [
      ["Funcionamento", "Enquanto mantém uma Imobilização válida, use uma ação bônus e gaste 10 Vigor para aplicar pressão dolorosa. A posição precisa alcançar uma articulação, musculatura ou ponto vulnerável; segurar somente roupa ou equipamento solto não basta."],
      ["Exclusão", "Na mesma oportunidade, escolha entre causar o dano de Imobilização Dolorosa ou aplicar Quebra de Defesa Parcial. Os dois efeitos não se acumulam."],
      ["Exemplo válido", "Com uma chave de braço mantida, o usuário no estágio 3 gasta a ação bônus e 10 Vigor para causar 6 de dano físico. Resistência física pertinente ainda pode reduzir esse dano."],
      ["Quando não funciona", "Segurar apenas a manga do alvo não oferece pressão corporal suficiente. Se o alvo escapar antes da aplicação, o dano não acontece."]
    ],
    related: ["quebra-de-defesa-parcial", "imobilizacao-acrobatica"]
  },
  {
    id: "projecao-e-arremessos",
    name: "Projeção e Arremessos",
    category: "Skill · Físico · Movimentação Ofensiva · Agarrões",
    status: "Aprovada",
    summary: "Permite lançar um alvo já agarrado a uma distância determinada pelo estágio.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Pegada Básica 1",
      "Distância": "1 / 2 / 4 / 5 / 6 casas",
      "Aterrissagem segura": "Reduz o dano calculado em 50%"
    },
    sections: [
      ["Funcionamento", "Depois de obter uma pegada válida, use uma ação e vença o confronto aplicável. O alvo precisa estar dentro do limite de peso que o usuário consegue erguer, e a trajetória e o destino precisam ser válidos."],
      ["Exemplo válido", "No estágio 3, o usuário pode lançar por até quatro casas um alvo dentro do seu limite de peso. Queda, colisão e terreno calculam o dano; uma aterrissagem segura reduz esse resultado em 50%, enquanto as demais recebem o dano integral."],
      ["Peso ou caminho inválido", "Um alvo pesado demais não pode ser projetado. Uma parede na trajetória também impede o lançamento através dela, mesmo que a distância disponível seja suficiente."],
      ["Falha", "Falhar no confronto gasta a ação, mas não desfaz automaticamente a pegada já obtida."],
      ["Manobra: Uchi Mata", "Uchi Mata não é uma Skill comprável. É um exemplo de Projeção: com apoio firme, base corporal acessível e posição válida, o usuário invade a base do alvo com quadril e perna e resolve normalmente Projeção e Arremessos."]
    ],
    related: ["imobilizacao-acrobatica", "contra-golpe-de-arremesso", "el-luchador"]
  },
  {
    id: "contra-golpe-de-arremesso",
    name: "Contra-Golpe de Arremesso",
    category: "Skill · Físico · Movimentação Ofensiva · Agarrões",
    status: "Aprovada",
    summary: "Aproveita o impulso de um ataque completamente bloqueado para ampliar a próxima Projeção.",
    facts: { "Estágios": "5", "Pré-requisito": "Projeção e Arremessos 2", "Distância adicional": "+1 / +2 / +3 / +4 / +5 casas", "Prazo": "Até o fim do próximo turno" },
    sections: [
      ["Funcionamento", "Depois de bloquear completamente um ataque físico corpo a corpo, aplique o bônus à próxima Projeção contra o mesmo atacante. A Skill não concede pegada, ação, reação ou arremesso automático."],
      ["Exemplo válido", "No estágio 3, um usuário com Projeção e Arremessos 3 pode lançar normalmente até quatro casas e acrescentar três, chegando a sete casas contra o atacante bloqueado."],
      ["Quando não funciona", "Esquivar, bloquear apenas parte do ataque ou tentar projetar outro personagem não ativa o bônus. Falhar na Projeção ou deixar o prazo terminar perde o benefício."]
    ], related: ["projecao-e-arremessos", "el-luchador"]
  },
  {
    id: "el-luchador",
    name: "El Luchador",
    category: "Skill · Físico · Movimentação Ofensiva · Agarrões",
    status: "Aprovada",
    summary: "Especializa a Projeção em impactos deliberados contra chão sólido.",
    facts: { "Estágios": "5", "Pré-requisitos": "Pegada Básica 5 e Projeção e Arremessos 3", "Dano adicional": "2 / 4 / 6 / 8 / 10" },
    sections: [
      ["Funcionamento", "Ao projetar deliberadamente o alvo contra chão sólido, acrescente o dano do estágio uma única vez. Não aumenta distância nem peso suportado."],
      ["Exemplo numérico", "Uma Projeção causa 12 de impacto contra o chão. El Luchador 3 acrescenta 6, totalizando 18."],
      ["Quando não funciona", "Água profunda, lama, vegetação macia ou outro amortecimento podem impedir o bônus. Parede, objeto e outra criatura usam regras próprias de colisão."]
    ], related: ["projecao-e-arremessos", "contra-golpe-de-arremesso"]
  },
  {
    id: "chutes-pesados",
    name: "Chutes Pesados",
    category: "Skill · Físico · Movimentação Ofensiva · Chutes",
    status: "Aprovada",
    summary: "Aumenta o impacto dos chutes e permite iniciá-los com avanço pago.",
    facts: { "Estágios": "5", "Dano": "+2 nos níveis 1–2; +4 nos níveis 3–4; Chute Giratório +6 no nível 5", "Avanço": "Até 2 casas no nível 2 e 3 casas no nível 4" },
    sections: [
      ["Estágios", "Nível 1: +2 de dano. Nível 2: avanço de até duas casas. Nível 3: bônus passa a +4. Nível 4: avanço de até três casas. Nível 5: Chute Giratório com +6 de dano total e custo adicional de 2 Vigor."],
      ["Exemplo válido", "No nível 4, o usuário pode pagar três casas do próprio deslocamento para alcançar o alvo e aplicar +4 se o chute acertar."],
      ["Limites", "O avanço não cria movimento gratuito. O bônus entra uma vez por chute que efetivamente acertar."]
    ], related: ["pes-marciais", "pes-de-chakra-esmagamento"]
  },
  {
    id: "pes-marciais",
    name: "Pés Marciais",
    category: "Skill · Físico · Movimentação Ofensiva · Chutes",
    status: "Aprovada",
    summary: "Aprimora postura, apoio e reposicionamento durante o combate com chutes.",
    facts: { "Estágios": "5", "Pré-requisito": "Chutes Pesados 1", "Reposicionamento no nível 3": "1 casa sem custo" },
    sections: [
      ["Estágios", "Nível 1: chute básico não abre automaticamente a guarda. Nível 2: chute com mãos ocupadas. Nível 3: após acertar, reposicione-se uma casa sem custo. Nível 4: troque apoio e direção em sequência compatível. Nível 5: após errar, retorne à guarda se ainda possuir apoio válido."],
      ["Exemplo válido", "Depois de acertar no nível 3, o usuário entra gratuitamente numa casa adjacente livre. Isso não consome movimento, mas também não concede novo ataque ou outro reposicionamento."],
      ["Quando não funciona", "Sem casa livre, apoio válido ou espaço corporal, o reposicionamento gratuito não pode ser realizado."]
    ], related: ["chutes-pesados", "pes-de-chakra-esmagamento"]
  },
  {
    id: "pes-de-chakra-esmagamento",
    name: "Pés de Chakra: Esmagamento",
    category: "Skill · Físico · Movimentação Ofensiva · Chutes",
    status: "Aprovada",
    summary: "Reforça um chute com Chakra para aumentar o dano e esmagar a mitigação de bloqueios.",
    facts: { "Estágios": "5", "Pré-requisito": "Pés Marciais 4", "Custo": "5 Chakra", "Dano e redução": "2 / 4 / 6 / 8 / 10" },
    sections: [
      ["Funcionamento", "Declare antes do chute e pague 5 Chakra. Ao acertar, acrescente o dano do estágio e reduza em igual quantidade a mitigação de bloqueio compatível, até o mínimo de zero."],
      ["Exemplo numérico", "No estágio 3, um chute de 10 ganha 6 e chega a 16. Se o bloqueio mitigaria 8, passa a mitigar 2; o alvo recebe 14."],
      ["Limites", "Sem bloqueio, o dano adicional continua existindo, mas não há mitigação a reduzir. Esquiva completa continua válida e cada valor entra uma vez."]
    ], related: ["chutes-pesados", "pes-marciais"]
  },
  {
    id: "punho-basico",
    name: "Punho Básico",
    category: "Skill · Físico · Movimentação Ofensiva · Punhos",
    status: "Aprovada",
    summary: "Acrescenta dano a cada soco realmente permitido pelas ações e Skills do personagem.",
    facts: { "Estágios": "5", "Dano por soco": "1 / 2 / 3 / 4 / 5", "Multiplicação narrativa": "Não" },
    sections: [
      ["Funcionamento", "Some o bônus ao dano-base de cada soco permitido. Normalmente há um soco por ação; narrar vários golpes não multiplica o bônus."],
      ["Exemplo com dois socos", "Se uma Skill permitir explicitamente dois socos no turno, Punho Básico 3 acrescenta 3 a cada soco efetivamente resolvido. Sem essa permissão, acrescenta apenas 3 uma vez."],
      ["Interação", "Uma técnica compatível, como Punho Perfurante, também recebe o bônus uma vez por golpe permitido."]
    ], related: ["punho-perfurante"]
  },
  {
    id: "punho-perfurante",
    name: "Punho Perfurante",
    category: "Skill · Físico · Movimentação Ofensiva · Punhos",
    status: "Aprovada",
    summary: "Concentra Chakra no punho para reduzir a mitigação de uma proteção perfurável.",
    facts: { "Estágios": "5", "Custo": "5 Chakra", "Redução de mitigação": "1 / 2 / 3 / 4 / 5" },
    sections: [
      ["Funcionamento", "Declare antes do ataque e pague 5 Chakra. Em acerto contra proteção compatível, reduza a mitigação até o mínimo de zero."],
      ["Exemplo numérico", "No estágio 4, uma proteção que mitigaria 7 passa a mitigar 3. Punho Básico pode acrescentar seu dano uma vez ao soco."],
      ["Quando não funciona", "Contra alvo sem proteção, não há mitigação para reduzir. Esquiva e bloqueio total continuam válidos."]
    ], related: ["punho-basico"]
  },
  {
    id: "imobilizacao-acrobatica",
    name: "Imobilização Acrobática",
    category: "Skill · Físico · Movimentação Ofensiva · Imobilização",
    status: "Aprovada",
    summary: "Permite iniciar uma tentativa de Imobilização ao concluir uma aproximação acrobática válida.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Imobilização Negra 1",
      "Distância inicial": "1 / 2 / 3 / 4 / 5 casas",
      "Movimento gratuito": "Não"
    },
    sections: [
      ["Funcionamento", "Depois de pagar normalmente o salto ou deslocamento, tente uma Imobilização ao terminar a aproximação junto do alvo. A trajetória, o apoio, o espaço e o ponto de chegada precisam ser válidos."],
      ["Abertura defensiva", "Até o próximo turno, a guarda do usuário fica aberta contra terceiros. Falhar no confronto deixa o usuário em posição desfavorável; a entrada nunca concede acerto automático."],
      ["Exemplo válido", "No estágio 3, o usuário percorre e paga três casas de uma corrida pela parede, aterrissa junto do alvo e tenta a Imobilização pelo confronto normal."],
      ["Quando não funciona", "Uma parede bloqueia a trajetória e não existe apoio para contorná-la. A distância liberada pela Skill não atravessa o obstáculo nem cria deslocamento."]
    ],
    related: ["imobilizacao-dolorosa"]
  },
  {
    id: "quebra-de-defesa-parcial",
    name: "Quebra de Defesa Parcial",
    category: "Skill · Físico · Movimentação Ofensiva · Imobilização",
    status: "Aprovada",
    summary: "Compromete uma defesa específica por meio da posição mantida na Imobilização.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Imobilização 1",
      "Penalidade técnica": "−1 / −2 / −3 / −4 / −5",
      "Acúmulo com Imobilização Dolorosa": "Não"
    },
    sections: [
      ["Funcionamento", "A penalidade é um ajuste técnico posterior à comparação dos modificadores de atributo. Ela vale somente para a defesa fisicamente comprometida e termina quando a contenção acaba."],
      ["Exemplo válido", "Ao prender o braço usado na guarda, o usuário no estágio 2 aplica −2 à resolução técnica daquela guarda. Os pontos e o modificador-base do atributo do alvo não mudam."],
      ["Defesas preservadas", "Se as pernas estão livres e existe espaço, o alvo ainda pode tentar uma esquiva pertinente. Armadura e uma defesa independente realizada por outro membro também permanecem."],
      ["Escolha de efeito", "Na mesma oportunidade de contenção, o usuário escolhe Quebra de Defesa Parcial ou o dano de Imobilização Dolorosa; nunca ambos."]
    ],
    related: ["imobilizacao-dolorosa", "quebra-de-defesa-completa"]
  },
  {
    id: "mamilos-doloridos",
    name: "Mamilos Doloridos",
    category: "Skill · Físico · Movimentação Ofensiva · Imobilização",
    status: "Aprovada",
    summary: "Uma torção dolorosa prejudica as ações de mobilidade do alvo no turno seguinte.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Quebra de Defesa Parcial 1",
      "Duração": "Até o fim do próximo turno do alvo",
      "Acumula consigo mesma": "Não"
    },
    sections: [
      ["Estágios 1 a 3", "Reduza o próximo deslocamento do alvo em uma, duas ou três casas, respectivamente. O deslocamento nunca fica abaixo de zero."],
      ["Estágio 4", "O alvo perde sua ação de movimento no próximo turno, mas conserva a ação principal e a ação extra."],
      ["Estágio 5", "O alvo perde a ação de movimento e a ação extra no próximo turno, mas conserva a ação principal."],
      ["Exemplo no grid", "Um alvo com seis casas de deslocamento atingido pelo estágio 3 poderá percorrer somente três casas no próximo deslocamento. Um novo uso antes desse turno não soma outra redução."],
      ["Quando não funciona", "A aplicação exige acesso físico coerente ao ponto pressionado. Roupa rígida, armadura inacessível ou uma pegada apenas no equipamento podem impedir a torção."]
    ],
    related: ["quebra-de-defesa-parcial", "quebra-de-defesa-completa"]
  },
  {
    id: "quebra-de-defesa-completa",
    name: "Quebra de Defesa Completa",
    category: "Skill · Físico · Movimentação Ofensiva · Imobilização",
    status: "Aprovada",
    summary: "Ignora progressivamente o bônus da guarda específica comprometida pela contenção.",
    facts: {
      "Estágios": "5",
      "Pré-requisito": "Mamilos Doloridos 5",
      "Bônus de guarda ignorado": "20% / 40% / 60% / 80% / 100%",
      "Arredondamento": "Sempre para baixo"
    },
    sections: [
      ["Funcionamento", "A porcentagem incide somente sobre o bônus concedido pela guarda fisicamente comprometida. Mesmo no estágio 5, não remove armadura, resistência corporal, esquiva possível, reação sobrenatural ou defesa independente de outro membro."],
      ["Exemplo numérico", "Uma guarda concede bônus 7. No estágio 2, ignore 40%: 7 × 0,40 = 2,8, arredondado para baixo em 2. A guarda ainda concede 5."],
      ["Rompimento completo", "No estágio 5, uma guarda de bônus 7 perde os 7 pontos enquanto aquela posição estiver comprometida. A esquiva do alvo e sua armadura continuam disponíveis se forem plausíveis."],
      ["Quando não funciona", "Prender a perna de um alvo não compromete automaticamente uma guarda executada com os dois braços. Sem ligação física entre a contenção e a defesa, nenhum bônus é ignorado."]
    ],
    related: ["quebra-de-defesa-parcial", "mamilos-doloridos"]
  },
  {
    id: "sequencia-de-punhos",
    name: "Sequência de Punhos",
    category: "Skill · Físico · Movimentação Ofensiva · Punhos",
    status: "Aprovada",
    summary: "Executa dois socos na mesma ação, com progressão do dano do segundo golpe.",
    facts: { "Estágios": "5", "Segundo soco": "20% / 40% / 60% / 80% / 100% do dano normal", "Arredondamento": "Para baixo" },
    sections: [
      ["Funcionamento", "Use uma ação principal e gaste 10 Vigor para resolver dois socos separadamente contra o mesmo alvo adjacente, sem movimento entre eles."],
      ["Punho Básico", "Punho Básico aumenta cada soco permitido. O bônus de FOR entra só no primeiro soco. Outros efeitos limitados a uma vez por ação continuam entrando somente uma vez, salvo texto expresso."],
      ["Exemplo numérico", "Um soco normal causa 20 e Punho Básico acrescenta 3. No nível 3, o primeiro causa 23 e o segundo causa 12 mais 3, total possível de 38 se ambos acertarem."],
      ["Interrupção", "Se o alvo sair do alcance ou ficar indisponível após o primeiro golpe, o segundo é perdido."]
    ], related: ["punho-basico", "punho-perfurante"]
  },
  {
    id: "reflexos-de-combate",
    name: "Reflexos de Combate",
    category: "Skill · Físico · Movimentação Defensiva",
    status: "Aprovada",
    summary: "Aprimora a leitura técnica de ameaças visíveis antes da escolha da defesa.",
    facts: { "Estágios": "5", "Atributo-base": "PER", "Concede resposta adicional": "Não" },
    sections: [
      ["Funcionamento", "PER é o primeiro comparador para perceber e interpretar uma ameaça visível. Reflexos 1–5 funciona como proficiência técnica quando os modificadores estão iguais ou próximos."],
      ["Exemplo", "Dois personagens possuem modificador de PER +1. Reflexos de Combate pode desempatar a leitura, mas o defensor ainda precisa possuir e escolher um aparo, bloqueio ou esquiva válido."],
      ["Limites", "Não concede reação, movimento ou defesa adicional e não revela ameaça verdadeiramente imperceptível sem outra capacidade apropriada."]
    ], related: ["aparo-de-maos-nuas"]
  },
  {
    id: "aparo-de-maos-nuas",
    name: "Aparo de Mãos Nuas",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Desvia ataques físicos desarmados em confronto de TEC.",
    facts: { "Estágios": "5", "Redução em acerto pleno": "5% / 10% / 15% / 20% / 25%", "Empate": "Recebe 50% do dano de −1 a +1" },
    sections: [
      ["Funcionamento", "Pague 5% do Vigor máximo. Use uma resposta válida. Calcule a margem como TEC do atacante menos TEC do defensor, com os ajustes aplicáveis. Margem −2 ou menor bloqueia. De −1 a +1, o raspão causa 50% do dano-base uma vez. Margem +2 ou maior é acerto pleno e a resposta reduz 5% / 10% / 15% / 20% / 25% conforme o estágio. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Exemplo numérico", "Dano-base 40. Margem 0 causa 20. Margem +2 no estágio 3 deixa 34 antes das proteções independentes."],
      ["Limites", "A Skill funciona contra golpe desarmado corpo a corpo e não causa dano no atacante."]
    ], related: ["reflexos-de-combate", "aparo-avancado"]
  },
  {
    id: "aparo-avancado",
    name: "Aparo Avançado",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Transforma um aparo desarmado vitorioso em contra-impacto no membro atacante.",
    facts: { "Estágios": "5", "Contra-impacto": "10% / 20% / 30% / 40% / 50% do ataque desarmado básico" },
    sections: [
      ["Funcionamento", "Em Aparo de Mãos Nuas com margem de TEC do atacante menos TEC do defensor de −2 ou menor, aplique o contra-impacto do estágio, arredondado para baixo, na mesma resposta."],
      ["Punho Básico", "Punho Básico aumenta o dano-base usado no cálculo. Bônus de técnicas, jutsus e manobras especiais não entram."],
      ["Exemplo numérico", "Seu ataque básico causa 20 e Punho Básico acrescenta 4: base 24. No nível 3, o contra-impacto causa 30%, ou 7 após arredondar para baixo."],
      ["Quando não funciona", "De −1 em diante, resolva o ataque pelo aparo de base; esta melhoria não ativa contra-impacto."]
    ], related: ["aparo-de-maos-nuas", "aparar-o-aco", "punho-basico"]
  },
  {
    id: "aparar-o-aco",
    name: "Aparar o Aço",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Permite desviar armas corpo a corpo com o próprio corpo, assumindo dano residual.",
    facts: { "Estágios": "5", "Dano de contato com margem −2 ou menor": "50% / 40% / 30% / 20% / 10%" },
    sections: [
      ["Funcionamento", "Pague 8% do Vigor máximo e use uma região segura da arma. Use uma resposta válida. Calcule a margem como TEC do atacante menos TEC do defensor, com os ajustes aplicáveis. Com −2 ou menor, desvie a arma e receba 50% / 40% / 30% / 20% / 10% como dano de contato do estágio. De −1 a +1, aplique o raspão de 50%; com +2 ou mais, o acerto pleno. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Exemplo numérico", "Dano-base 50. Margem −2 no nível 4 deixa 10 de contato, margem 0 deixa 25 por raspão, margem +2 deixa 50 antes das proteções independentes."],
      ["Quando não funciona", "Não serve contra área, arma flexível fora de controle, energia contínua ou arma grande demais para ser desviada."]
    ], related: ["aparo-avancado", "punhos-de-chakra-aparar"]
  },
  {
    id: "punhos-de-chakra-aparar",
    name: "Punhos de Chakra: Aparar",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Reforça o membro com Chakra para eliminar o dano residual de um aparo vitorioso.",
    facts: { "Estágios": "5", "Custo de Chakra": "10% / 9% / 8% / 7% / 6% do máximo" },
    sections: [
      ["Funcionamento", "Pague o Chakra durante a mesma resposta de Aparar o Aço. Na margem −2 ou menor, elimine o dano de contato. Nas outras margens, preserve o resultado de ataque de Aparar o Aço."],
      ["Exemplo", "Com Aparar o Aço 3 e dano-base 40, margem −2 causaria 12 de contato e passa a zero. Margem 0 continua em 20 por raspão."],
      ["Limites", "A aplicação instantânea dispensa concentração sustentada. Desarme ou quebra precisam de efeito próprio."]
    ], related: ["aparar-o-aco", "aparar-projeteis", "fluxo-de-chakra"]
  },
  {
    id: "aparar-projeteis",
    name: "Aparar Projéteis",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Desvia vários projéteis físicos leves pertencentes à mesma ação ofensiva.",
    facts: { "Estágios": "5", "Projéteis por resposta": "2 / 3 / 4 / 5 / 6", "Atributo-base": "AGI" },
    sections: [
      ["Funcionamento", "Pague 8% do Vigor máximo e confronte AGI e Skills contra o disparo. Em sucesso, desvie até o limite do estágio para direção segura."],
      ["Exemplo", "No nível 3, uma resposta pode desviar até quatro shurikens da mesma ação, desde que vença o confronto."],
      ["Limites", "Não redireciona contra outro alvo e não serve contra projétil explosivo, gigante, energético ou efeito de área."]
    ], related: ["punhos-de-chakra-aparar", "repelimento-continuo", "repelimento-pesado"]
  },
  {
    id: "repelimento-continuo",
    name: "Repelimento Contínuo",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Sustenta uma postura de aparos físicos pagando uma única manutenção em Vigor.",
    facts: { "Estágios": "5", "Manutenção de Vigor": "10% / 9% / 8% / 7% / 6% do máximo", "Concede respostas adicionais": "Não" },
    sections: [
      ["Funcionamento", "Ative com ação bônus e concentração. Enquanto mantida, a manutenção substitui os custos individuais de Vigor de Aparo de Mãos Nuas, Aparar o Aço e Aparar Projéteis."],
      ["Exemplo", "No nível 3, pague 8% do Vigor máximo no turno. Os aparos físicos cobertos não cobram novamente Vigor, mas cada um ainda consome resposta disponível e exige confronto."],
      ["Limites", "Punhos de Chakra: Aparar continua consumindo Chakra. Perder concentração ou não pagar a manutenção encerra a Skill."]
    ], related: ["aparo-de-maos-nuas", "aparar-o-aco", "aparar-projeteis"]
  },
  {
    id: "repelimento-pesado",
    name: "Repelimento Pesado",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Usa Chakra e força corporal para desviar projéteis físicos médios e pesados.",
    facts: { "Estágios": "5", "Limite da capacidade de erguer": "20% / 40% / 60% / 80% / 100%", "Atributo-base": "FOR" },
    sections: [
      ["Funcionamento", "Pague 10% do Chakra máximo e confronte FOR e as Skills contra o atributo e a técnica do lançamento. Em sucesso, desvie para uma direção segura."],
      ["Exemplo", "Se sua capacidade normal de erguer é 100 kg, o nível 3 permite tentar repelir projétil físico de até 60 kg."],
      ["Limites", "Não devolve o objeto ao atacante nem interrompe automaticamente efeito explosivo."]
    ], related: ["aparar-projeteis", "repelimento-de-ninjutsu"]
  },
  {
    id: "repelimento-de-ninjutsu",
    name: "Repelimento de Ninjutsu",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Desvia a trajetória de um Ninjutsu compacto mediante confronto físico e energético.",
    facts: { "Estágios": "5", "Rank máximo": "E / D / C / B / A", "Atributos": "FOR contra POT" },
    sections: [
      ["Custo", "Pague pelo menos 50% do custo de Chakra registrado no Jutsu, arredondando para cima. Propriedades específicas podem exigir mais."],
      ["Funcionamento", "Confronte FOR e a Skill contra POT, Rank, domínio e propriedades do Jutsu. Em sucesso, mude a trajetória para local seguro sem apontar contra outro alvo."],
      ["Exemplo numérico", "Um Jutsu elegível custa 35 Chakra. A tentativa custa pelo menos 18 Chakra após arredondar para cima."],
      ["Quando não funciona", "Não funciona contra técnica cortante, perfurante, explosiva, de área, contínua, gasosa, envolvente ou sem núcleo físico desviável."]
    ], related: ["repelimento-pesado"]
  }
];
