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
  "chakra-nos-pes": { type: "Ativa sustentada", activation: "Ação compatível com o movimento", cost: "Conforme regra de Chakra nos Pés", duration: "Enquanto sustentada", maintenance: "Conforme cenário", concentration: "Quando exigida pelo confronto", prerequisites: [] },
  "fluxo-de-chakra": { type: "Passiva de sustentação", activation: "Integrada à aplicação", prerequisites: [{ id: "canalizacao-micro", name: "Canalização Micro", level: 3 }] },
  "canalizacao-fluida": { type: "Passiva de sustentação", activation: "Integrada à manutenção", prerequisites: [{ id: "canalizacao-micro", name: "Canalização Micro", level: 2 }] },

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
  "estocada-distante": { type: "Passiva aplicada à estocada", activation: "Antes de uma estocada compatível", cost: "Movimento percorrido", duration: "Uma estocada", prerequisites: [{ id: "estocada-e-perfuracao", name: "Estocada e Perfuração", level: 3 }] }
};

const physicalSkillArticles = [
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
      ["Funcionamento", "Reduza cada impacto físico, inclusive golpe físico reforçado por jutsu. Não reduz fogo direto, veneno, doença ou efeito sem impacto físico."],
      ["Exemplo", "No estágio 3, dois golpes de 10 causam 4 HP cada após reduzir 6 de cada impacto; a mitigação não é uma reserva única por rodada."],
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
      ["Punho Básico", "Punho Básico aumenta cada soco permitido. Outros efeitos limitados a uma vez por ação continuam entrando somente uma vez, salvo texto expresso."],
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
    summary: "Desvia ataques físicos desarmados por confronto de Agilidade e técnica.",
    facts: { "Estágios": "5", "Redução na derrota": "5% / 10% / 15% / 20% / 25%", "Empate": "Recebe 50% do dano" },
    sections: [
      ["Funcionamento", "Use uma resposta defensiva, pague 5% do Vigor máximo e compare AGI e as Skills pertinentes. Vitória desvia o golpe; empate recebe metade; derrota recebe o dano reduzido pelo estágio."],
      ["Exemplo numérico", "Um golpe causaria 40. Em empate, causa 20. Em derrota contra Aparo 3, reduza 15%, ou 6, e receba 34."],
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
      ["Funcionamento", "Ao vencer Aparo de Mãos Nuas, cause ao membro atacante a porcentagem do seu dano desarmado básico, arredondando para baixo, sem gastar ação ofensiva adicional."],
      ["Punho Básico", "Punho Básico aumenta o dano-base usado no cálculo. Bônus de técnicas, jutsus e manobras especiais não entram."],
      ["Exemplo numérico", "Seu ataque básico causa 20 e Punho Básico acrescenta 4: base 24. No nível 3, o contra-impacto causa 30%, ou 7 após arredondar para baixo."],
      ["Quando não funciona", "Não há contra-impacto em empate ou derrota."]
    ], related: ["aparo-de-maos-nuas", "aparar-o-aco", "punho-basico"]
  },
  {
    id: "aparar-o-aco",
    name: "Aparar o Aço",
    category: "Skill · Físico · Movimentação Defensiva · Aparo",
    status: "Aprovada",
    summary: "Permite desviar armas corpo a corpo com o próprio corpo, assumindo dano residual.",
    facts: { "Estágios": "5", "Dano residual na vitória": "50% / 40% / 30% / 20% / 10%" },
    sections: [
      ["Funcionamento", "Pague 8% do Vigor máximo e tente atingir a lateral, haste ou região segura da arma. Empate ou derrota recebe dano integral; vitória desvia e recebe o dano residual do estágio."],
      ["Exemplo numérico", "Uma arma causaria 50. Aparar o Aço 4 vence o confronto e recebe 20%, ou 10 de dano residual antes das resistências aplicáveis."],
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
      ["Funcionamento", "Aplique Chakra durante a resposta. Em sucesso, elimine o dano residual de Aparar o Aço e permita contato seguro com arma compatível."],
      ["Exemplo", "Aparar o Aço 3 normalmente deixaria 30% de dano residual. Com esta Skill e vitória, esse residual cai a zero."],
      ["Limites", "Não quebra ou desarma automaticamente. Empate ou derrota ainda recebe dano normal. A aplicação instantânea não ocupa concentração sustentada."]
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
