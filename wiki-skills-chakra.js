const chakraSkillCatalogLoaded = true;

Object.assign(skillArticleMetadata, {
  "moldar-chakra-basico": { type: "Passiva de aprendizado", activation: "Ao aprender ou executar Jutsu", prerequisites: [] },
  "moldar-chakra-intermediario": { type: "Passiva de aprendizado", activation: "Ao aprender ou executar Jutsu", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 5 }] },
  "moldar-chakra-avancado": { type: "Passiva de aprendizado", activation: "Ao aprender ou executar Jutsu", prerequisites: [{ id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", level: 5 }] },
  "mestre-do-molde": { type: "Passiva de aprendizado", activation: "Ao aprender ou executar Jutsu", prerequisites: [{ id: "moldar-chakra-avancado", name: "Moldar Chakra Avançado", level: 5 }] },
  "jutsu-continuo": { type: "Passiva de sustentação", activation: "Durante técnica marcada como contínua", cost: "Manutenção da ficha do Jutsu", duration: "Conforme a ficha", concentration: "Quando exigida", prerequisites: [{ id: "canalizacao-fluida", name: "Canalização Fluida", level: 3 }] },
  "manipulacao-refinada": { type: "Passiva aplicada", activation: "Ao executar técnica com propriedade ajustável", prerequisites: [{ id: "canalizacao-fluida", name: "Canalização Fluida", level: 3 }, { id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", level: 1 }] }
});

Object.assign(skillArticleMetadata, {
  "compreensao-basica-do-espaco": { type: "Passiva espacial", activation: "Ao preparar técnica Espaço-Tempo", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 3 }] },
  "invocacao-menor": { type: "Passiva de invocação", activation: "Ao executar Jutsu de invocação", prerequisites: [{ id: "compreensao-basica-do-espaco", name: "Compreensão Básica do Espaço", level: 2 }] },
  "invocacao-media": { type: "Passiva de invocação", activation: "Ao executar Jutsu de invocação", prerequisites: [{ id: "invocacao-menor", name: "Invocação Menor", level: 5 }, { id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", level: 1 }] },
  "invocacao-maior": { type: "Passiva de invocação", activation: "Ao executar Jutsu de invocação", prerequisites: [{ id: "invocacao-media", name: "Invocação Média", level: 5 }, { id: "moldar-chakra-avancado", name: "Moldar Chakra Avançado", level: 1 }] },
  "invocacao-multipla": { type: "Passiva aplicada", activation: "Ao dividir Jutsu de invocação compatível", prerequisites: [{ id: "invocacao-media", name: "Invocação Média", level: 3 }] },
  "selamento-basico": { type: "Passiva de Fūinjutsu", activation: "Ao executar selamento compatível", prerequisites: [{ id: "compreensao-basica-do-espaco", name: "Compreensão Básica do Espaço", level: 2 }] },
  "selamento-intermediario": { type: "Passiva de Fūinjutsu", activation: "Ao executar selamento compatível", prerequisites: [{ id: "selamento-basico", name: "Selamento Básico", level: 5 }, { id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", level: 1 }] },
  "selamento-avancado": { type: "Passiva de Fūinjutsu", activation: "Ao executar selamento compatível", prerequisites: [{ id: "selamento-intermediario", name: "Selamento Intermediário", level: 5 }, { id: "moldar-chakra-avancado", name: "Moldar Chakra Avançado", level: 1 }] },
  "selamento-de-energias": { type: "Especialização de Fūinjutsu", activation: "Ao executar selo de energia", prerequisites: [{ id: "selamento-intermediario", name: "Selamento Intermediário", level: 3 }] }
});

const chakraSkillArticles = [
  {
    id: "moldar-chakra-basico", name: "Moldar Chakra Básico", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Autoriza estruturas de Complexidade 1–5 e inicia a permissão de Ranks E e D.",
    facts: { "Estágios": "5", "Complexidade": "1 / 2 / 3 / 4 / 5", "Ranks": "E no estágio 1; D no estágio 3 e nível 3", "Aprendizado":"Reduz fillers, mínimo de 1" },
    sections: [
      ["Perks e fillers", "O estágio da Perk define o limite de Complexidade. Com o rank liberado e os requisitos da técnica cumpridos, você aprende cada Jutsu existente em 1 filler. Cada filler ensina um único Jutsu."],
      ["Estágios", "Cada estágio aumenta em um a Complexidade de Molde máxima: 1, 2, 3, 4 ou 5. Rank E abre no estágio 1. Rank D exige estágio 3 e personagem nível 3."],
      ["Como ler uma ficha", "Um Jutsu informa Rank e Complexidade. Para aprender um Rank D de Complexidade 4, o personagem precisa estar no nível 3, possuir Moldar Chakra Básico 4 e cumprir os demais requisitos."],
      ["Exemplo", "No nível 3, Básico 3 libera Rank D até Complexidade 3. Para um D de Complexidade 4, você precisa de Básico 4. O treino leva 1 filler em ambos os casos."],
      ["Aprendizado por filler", "A base é: Rank E, 1 filler; D, 2; C, 3; B, 4; A ou criação de Jutsu, 5; S, 6. Cada patamar que libera D, C, B, A ou S reduz em um o treino daquele rank e dos superiores, até o mínimo de um filler. Cada filler ensina somente um Jutsu, mesmo quando haveria redução excedente."],
      ["Exemplo de aprendizado", "Ao liberar D, o treino de D cai para um filler e o de C para dois. Ao liberar C, o treino de C cai para um. Esse filler é dedicado a um único Jutsu; não é possível aprender dois Rank E ou D no mesmo texto."],
      ["Limites", "O Molde reduz o tempo de treino. O gasto de chakra, dano, alcance, duração e número de alvos seguem a ficha do Jutsu."]
    ], related: ["moldar-chakra-intermediario", "selos-de-mao"]
  },
  {
    id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Autoriza estruturas de Complexidade 6–10 e técnicas Rank C a partir do nível 8.",
    facts: { "Estágios": "5", "Complexidade": "6 / 7 / 8 / 9 / 10", "Rank C": "Estágio 1 e personagem nível 8" },
    sections: [
      ["Perks e fillers", "O estágio da Perk define o limite de Complexidade. Com o rank liberado e os requisitos da técnica cumpridos, você aprende cada Jutsu existente em 1 filler. Cada filler ensina um único Jutsu."],
      ["Estágios", "Os cinco estágios elevam a Complexidade máxima para 6, 7, 8, 9 ou 10. Rank C exige pelo menos o estágio 1 e nível de personagem 8."],
      ["Exemplo", "No nível 8, Intermediário 1 libera Rank C até Complexidade 6. Para um C de Complexidade 9, você precisa de Intermediário 4. O treino leva 1 filler em ambos os casos."],
      ["Limites", "Não libera automaticamente múltiplos alvos, barreira, sustentação ou alteração de forma; essas propriedades vêm da ficha e das especializações."]
    ], related: ["moldar-chakra-basico", "moldar-chakra-avancado", "manipulacao-refinada"]
  },
  {
    id: "moldar-chakra-avancado", name: "Moldar Chakra Avançado", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Autoriza estruturas de Complexidade 11–15 e técnicas Rank B a partir do nível 15.",
    facts: { "Estágios": "5", "Complexidade": "11 / 12 / 13 / 14 / 15", "Rank B": "Estágio 1 e personagem nível 15" },
    sections: [
      ["Perks e fillers", "O estágio da Perk define o limite de Complexidade. Com o rank liberado e os requisitos da técnica cumpridos, você aprende cada Jutsu existente em 1 filler. Cada filler ensina um único Jutsu."],
      ["Estágios", "Os cinco estágios elevam a Complexidade máxima para 11, 12, 13, 14 ou 15. Rank B exige estágio 1 e personagem nível 15."],
      ["Exemplo", "No nível 15, Avançado 1 libera Rank B até Complexidade 11. Para um B de Complexidade 12, você precisa de Avançado 2. O treino leva 1 filler em ambos os casos."],
      ["Limites", "Complexidade representa estrutura, não potência. Um Jutsu simples pode ser poderoso por sua ficha sem exigir Complexidade 15."]
    ], related: ["moldar-chakra-intermediario", "mestre-do-molde"]
  },
  {
    id: "mestre-do-molde", name: "Mestre do Molde", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Conclui a formação geral com Complexidade 16–20, Rank A no nível 25 e Rank S no nível 35.",
    facts: { "Estágios": "5", "Complexidade": "16 / 17 / 18 / 19 / 20", "Ranks": "A no estágio 1 e nível 25; S no estágio 5 e nível 35" },
    sections: [
      ["Perks e fillers", "O estágio da Perk define o limite de Complexidade. Com o rank liberado e os requisitos da técnica cumpridos, você aprende cada Jutsu existente em 1 filler. Cada filler ensina um único Jutsu."],
      ["Estágios", "Os estágios elevam a Complexidade máxima para 16, 17, 18, 19 ou 20. Rank A exige estágio 1 e nível 25. Rank S exige estágio 5 e nível 35."],
      ["Treino de Rank A", "No nível 25, Mestre 1 libera Rank A até Complexidade 16. Para um A de Complexidade 18, você precisa de Mestre 3. O treino leva 1 filler em ambos os casos."],
      ["Exemplo", "No nível 30, Mestre do Molde 5 permite Complexidade 20 e Rank A, mas Rank S continua bloqueado até o nível 35."],
      ["Limites", "Ao liberar Rank S, o treino de cada Jutsu S passa a 1 filler. O Molde não altera o gasto de chakra nem concede elementos ou efeitos compostos. Especializações continuam obrigatórias."]
    ], related: ["moldar-chakra-avancado"]
  },
  {
    id: "jutsu-continuo", name: "Jutsu Contínuo", category: "Skill · Chakra · Fundamentos · Sustentação", status: "Aprovada",
    summary: "Permite sustentar técnicas explicitamente marcadas como contínuas, pagando sua manutenção.",
    facts: { "Estágios": "5", "Rank contínuo máximo": "E / D / C / B / A", "Rank S": "Exige regra própria" },
    sections: [
      ["Estágios", "Cada estágio permite sustentar uma técnica contínua até Rank E, D, C, B ou A. A técnica precisa ter custo de manutenção, duração e regra de concentração definidos."],
      ["Ações durante manutenção", "Manter deixa o efeito existente ativo. Se a ficha exigir ação para atacar, mover ou aplicar novamente, essa ação continua obrigatória. Fluxo e Canalização Fluida determinam onde e como o efeito pode ser mantido."],
      ["Exemplo", "Um chicote Rank C exige 8 Chakra por turno e ação para golpear. Jutsu Contínuo 3 permite mantê-lo, mas o usuário paga 8 e ainda gasta a ação sempre que quiser atacar."],
      ["Limites", "Não repete dano gratuitamente, não remove selos da ativação inicial e não permite sustentar duas técnicas sem autorização expressa."]
    ], related: ["canalizacao-fluida", "fluxo-de-chakra"]
  },
  {
    id: "manipulacao-refinada", name: "Manipulação Refinada", category: "Skill · Chakra · Fundamentos · Controle", status: "Aprovada",
    summary: "Ajusta propriedades que a ficha do Jutsu marque expressamente como manipuláveis.",
    facts: { "Estágios": "5", "Categorias dominadas": "1 / 2 / 3 / 4 / 5", "Categorias": "Direção, origem, forma, distribuição e trajetória" },
    sections: [
      ["Estágios", "Escolha uma nova categoria por estágio: direção, ponto de origem, forma, distribuição entre alvos ou trajetória. A escolha fica registrada e só funciona em Jutsu que autorize aquela categoria."],
      ["Exemplo", "O Jutsu permite ajustar direção e forma. Um personagem que escolheu apenas direção pode curvá-lo dentro dos limites da ficha, mas não transformá-lo em cone."],
      ["Confronto", "Se o ajuste ocorrer sob pressão ou disputar controle com outro efeito, use CTR e o domínio pertinente. A ficha determina dificuldade e consequência."],
      ["Limites", "Não aumenta dano, área, alcance, duração ou alvos; redistribuir nunca ultrapassa os totais da ficha."]
    ], related: ["canalizacao-fluida", "moldar-chakra-intermediario"]
  },
  {
    id: "compreensao-basica-do-espaco", name: "Compreensão Básica do Espaço", category: "Skill · Chakra · Espaço-Tempo · Fundamento", status: "Aprovada",
    summary: "Ensina a reconhecer, preparar e estabilizar âncoras usadas por invocações e selamentos; não teletransporta sozinho.",
    facts: { "Estágios": "5", "Âncoras próprias": "Reconhecer / 1 / 2 / 3 / 5", "Pré-requisito": "Moldar Chakra Básico 3" },
    sections: [
      ["Estágios", "Nível 1: reconheça contrato, selo e âncora espacial próprios. Nível 2: prepare uma âncora temporária por cena numa superfície tocada. Nível 3: mantenha duas. Nível 4: mantenha três e reconheça direção aproximada na mesma região. Nível 5: mantenha até cinco e estabilize uma técnica compatível sob pressão usando CTR."],
      ["Exemplo", "No nível 3, o usuário marca o acampamento e uma sala segura. Uma invocação que exija âncora pode usar uma delas se sua própria ficha permitir; a Skill não cria uma passagem entre os dois pontos."],
      ["Limites", "Não concede teleporte, contrato, invocação, armazenamento ou rastreamento de âncora alheia. Cada Jutsu define alcance, permanência e consumo da marca."]
    ], related: ["invocacao-menor", "selamento-basico"]
  },
  {
    id: "invocacao-menor", name: "Invocação Menor", category: "Skill · Chakra · Espaço-Tempo · Invocação", status: "Aprovada",
    summary: "Autoriza Carga de Invocação 1–5 em técnicas e contratos compatíveis.",
    facts: { "Estágios": "5", "Carga máxima": "1 / 2 / 3 / 4 / 5", "Cria contrato": "Não" },
    sections: [
      ["Funcionamento", "Cada estágio permite uma Carga total de 1 a 5. A ficha da criatura ou objeto informa sua Carga; Rank, custo, contrato, duração e ações vêm do Jutsu."],
      ["Exemplo", "Com estágio 4, invoque uma criatura de Carga 4 ou, se possuir Invocação Múltipla e fichas compatíveis, duas de Carga 2. Todos os custos continuam."],
      ["Limites", "Não cria contrato, criatura ou item. Não permite trazer pessoa resistente sem técnica específica e consentimento ou confronto previsto."]
    ], related: ["invocacao-media", "invocacao-multipla"]
  },
  {
    id: "invocacao-media", name: "Invocação Média", category: "Skill · Chakra · Espaço-Tempo · Invocação", status: "Aprovada",
    summary: "Amplia a Carga de Invocação para 6–10 sem reduzir o custo das entidades trazidas.",
    facts: { "Estágios": "5", "Carga máxima": "6 / 7 / 8 / 9 / 10", "Pré-requisito": "Invocação Menor 5" },
    sections: [
      ["Funcionamento", "Os estágios autorizam Carga total 6, 7, 8, 9 ou 10. A técnica ainda precisa respeitar Molde, Rank, contrato e espaço físico de chegada."],
      ["Exemplo", "Invocação Média 3 autoriza Carga 8. Uma criatura de Carga 9 continua indisponível, mesmo que o usuário tenha Chakra suficiente."],
      ["Limites", "Não aumenta estatísticas da invocação, não prolonga duração e não permite sobrepor criaturas na mesma casa."]
    ], related: ["invocacao-menor", "invocacao-maior", "invocacao-multipla"]
  },
  {
    id: "invocacao-maior", name: "Invocação Maior", category: "Skill · Chakra · Espaço-Tempo · Invocação", status: "Aprovada",
    summary: "Autoriza Carga de Invocação 11–15 para entidades e objetos de escala excepcional.",
    facts: { "Estágios": "5", "Carga máxima": "11 / 12 / 13 / 14 / 15", "Pré-requisito": "Invocação Média 5" },
    sections: [
      ["Funcionamento", "Os estágios autorizam Carga total 11–15. Invocações de Rank S continuam exigindo Mestre do Molde 5, personagem nível 35 e ficha específica."],
      ["Exemplo", "Uma criatura Rank A de Carga 13 exige Invocação Maior 3, Molde e Rank suficientes, contrato válido e o custo integral registrado."],
      ["Limites", "Carga mede capacidade de atravessar a invocação, não poder de combate. Tamanho, atributos e técnicas vêm da ficha invocada."]
    ], related: ["invocacao-media", "invocacao-multipla"]
  },
  {
    id: "invocacao-multipla", name: "Invocação Múltipla", category: "Skill · Chakra · Espaço-Tempo · Invocação", status: "Aprovada",
    summary: "Divide a Carga total disponível entre várias invocações compatíveis.",
    facts: { "Estágios": "5", "Quantidade máxima": "2 / 3 / 4 / 5 / 6", "Carga adicional": "Nenhuma" },
    sections: [
      ["Funcionamento", "Invoque até 2, 3, 4, 5 ou 6 entidades, desde que a soma das Cargas não ultrapasse seu limite e a ficha permita execução múltipla. Pague custo por entidade ou o custo múltiplo escrito no Jutsu."],
      ["Exemplo", "Com Carga máxima 8 e Múltipla 3, invoque três entidades de Carga 2, total 6; três de Carga 3 seriam total 9 e não caberiam."],
      ["Limites", "Não duplica criatura única, não reduz custo e não concede ações extras ao invocador."]
    ], related: ["invocacao-menor", "invocacao-media", "invocacao-maior"]
  },
  {
    id: "selamento-basico", name: "Selamento Básico", category: "Skill · Chakra · Espaço-Tempo · Fūinjutsu", status: "Aprovada",
    summary: "Autoriza selos de Complexidade 1–5 para armazenamento e marcações simples.",
    facts: { "Estágios": "5", "Complexidade de Selo": "1 / 2 / 3 / 4 / 5", "Rank": "Segue Molde geral e ficha" },
    sections: [
      ["Funcionamento", "Cada estágio autoriza Complexidade de Selo 1–5. A ficha informa o que pode ser selado, capacidade, preparação, superfície, duração e condição de abertura."],
      ["Exemplo", "Um selo de inventário Rank D e Complexidade 4 exige Selamento Básico 4, Rank D liberado e material de inscrição indicado."],
      ["Limites", "Não sela seres, Chakra hostil ou Jutsu ativo sem ficha específica. Não cria espaço infinito."]
    ], related: ["selamento-intermediario", "selamento-de-energias"]
  },
  {
    id: "selamento-intermediario", name: "Selamento Intermediário", category: "Skill · Chakra · Espaço-Tempo · Fūinjutsu", status: "Aprovada",
    summary: "Autoriza selos de Complexidade 6–10 e estruturas com condições ou manutenção.",
    facts: { "Estágios": "5", "Complexidade de Selo": "6 / 7 / 8 / 9 / 10", "Pré-requisito": "Selamento Básico 5" },
    sections: [
      ["Funcionamento", "Autoriza Complexidade 6–10. Selos intermediários podem possuir condição, manutenção ou múltiplas camadas somente quando a ficha descrever essas propriedades."],
      ["Exemplo", "Uma barreira selada de Complexidade 8 exige Intermediário 3. A Skill não define a área nem a resistência; esses valores vêm da técnica."],
      ["Limites", "Não concede confinamento absoluto, ativação remota ou gatilho inteligente sem regra específica."]
    ], related: ["selamento-basico", "selamento-avancado", "selamento-de-energias"]
  },
  {
    id: "selamento-avancado", name: "Selamento Avançado", category: "Skill · Chakra · Espaço-Tempo · Fūinjutsu", status: "Aprovada",
    summary: "Autoriza selos de Complexidade 11–15; técnicas superiores continuam dependentes de Rank, preparo e contrajogo.",
    facts: { "Estágios": "5", "Complexidade de Selo": "11 / 12 / 13 / 14 / 15", "Pré-requisito": "Selamento Intermediário 5" },
    sections: [
      ["Funcionamento", "Autoriza Complexidade 11–15 para selos avançados. Cada ficha precisa informar confronto, capacidade, quebra, duração e consequências de falha."],
      ["Exemplo", "Um confinamento Rank A de Complexidade 14 exige Avançado 4, Mestre do Molde 1, nível 25 e os requisitos próprios."],
      ["Limites", "Não sela automaticamente Bijū, linhagem, alma ou alvo consciente. Esses casos exigem técnica exclusiva e confronto explícito."]
    ], related: ["selamento-intermediario", "selamento-de-energias"]
  },
  {
    id: "selamento-de-energias", name: "Selamento de Energias", category: "Skill · Chakra · Espaço-Tempo · Fūinjutsu", status: "Aprovada",
    summary: "Especializa selos para uma categoria de energia conhecida, sem conceder absorção universal.",
    facts: { "Estágios": "5", "Categorias conhecidas": "1 / 2 / 3 / 4 / 5", "Exemplos": "Chakra comum, elemental, natural, mental ou amaldiçoado" },
    sections: [
      ["Estágios", "Escolha uma categoria de energia por estágio. A escolha permite usar selos compatíveis contra aquela categoria; não ensina técnicas que ainda não possui."],
      ["Confronto", "Energia ativa ou controlada resiste usando POT, CTR ou atributo indicado pela técnica contra CTR e domínio do selador. Empate contém até o fim do turno; derrota rompe a tentativa."],
      ["Exemplo", "O usuário escolheu Chakra elemental. Pode executar um selo que declare conter uma chama de Chakra, mas não selar energia natural sem ter escolhido essa categoria."],
      ["Limites", "Não absorve Chakra, não converte energia em reserva e não remove vínculo de Jinchūriki, maldição ou contrato sem técnica específica."]
    ], related: ["selamento-basico", "selamento-intermediario", "selamento-avancado"]
  }
];

const yangASkills = [
  {
    id: "controle_de_energia_espiritual_basica", slug: "controle-de-energia-espiritual-basica", name: "Controle de Energia Espiritual Básica",
    requires: [{ type: "playerLevel", level: 1 }], cost: "Passiva",
    summary: "Molda e estabiliza Chakra Yang durante o tratamento.",
    stages: [
      "Molde Yang no próprio corpo.",
      "Mantenha o Yang estável na área ferida. Este estágio atende ao requisito de Regeneração Superficial.",
      "Aplique Yang em outra pessoa por contato, com Fluxo de Chakra 4.",
      "Uma vez por cena, receba +1 CTR num confronto para manter um tratamento interrompido.",
      "Aplique o +1 CTR aos confrontos para manter os tratamentos da cena."
    ],
    rules: "A passiva modifica o tratamento. Cada procedimento conserva ação, contato e custo próprios."
  },
  {
    id: "regeneracao_superficial", slug: "regeneracao-superficial", name: "Regeneração Superficial",
    requires: [{ id: "controle_de_energia_espiritual_basica", level: 2 }, { id: "fluxo_chakra", level: 2 }],
    cost: "8, 10, 12, 14 ou 16 CH",
    summary: "Recupera HP em ferimentos leves por contato.",
    stages: ["Cure 5 HP por 8 CH.", "Cure 10 HP por 10 CH.", "Cure 15 HP por 12 CH.", "Cure 20 HP por 14 CH.", "Cure 25 HP por 16 CH."],
    rules: "Uma ação por aplicação, até duas aplicações por paciente por cena e até o HP máximo. Para tratar outra pessoa, use Fluxo de Chakra 4. Não resolve veneno, doença, maldição, fratura nem lesão de órgão."
  },
  {
    id: "costurar_tecido_basico", slug: "costurar-tecido-basico", name: "Costurar Tecido Básico",
    requires: [{ id: "canalizacao_fluida", level: 1 }, { id: "controle_de_energia_espiritual_basica", level: 2 }],
    cost: "10 CH por ação",
    summary: "Fecha ferimentos para interromper o sangramento.",
    stages: ["Feche um corte superficial.", "A costura aguenta caminhada.", "Feche um sangramento profundo.", "A costura aguenta corrida e combate.", "Feche dois ferimentos do mesmo paciente na mesma ação."],
    rules: "Exige contato, custa 10 CH mesmo no estágio 5 e não recupera HP. Para tratar outra pessoa, use Fluxo de Chakra 4."
  },
  {
    id: "emendar_ossos_com_itens", slug: "emendar-ossos-com-itens", name: "Emendar Ossos com Itens",
    requires: [{ id: "regeneracao_superficial", level: 1 }, { id: "costurar_tecido_basico", level: 1 }],
    cost: "10 CH e uma tala",
    summary: "Estabiliza uma fratura e protege o paciente durante o transporte.",
    stages: ["Imobilize dedo, mão ou pé para transporte.", "Imobilize um braço.", "Imobilize uma perna. O paciente pode andar devagar.", "Estabilize costela ou clavícula.", "O membro tratado volta a ter uso leve na cena seguinte, sem esforço pesado."],
    rules: "Uma ação por contato, com 10 CH e uma tala. A estabilização não devolve HP. Para tratar outra pessoa, use Fluxo de Chakra 4."
  },
  {
    id: "transferencia_de_chakra", slug: "transferencia-de-chakra", name: "Transferência de Chakra",
    requires: [{ id: "regeneracao_superficial", level: 2 }, { id: "fluxo_chakra", level: 4 }],
    cost: "Total entregue com desconto, arredondado para cima",
    summary: "Distribui Chakra do próprio saldo entre aliados alcançáveis por contato.",
    stages: [
      "Entregue até 10 CH para um alvo. O doador paga 90% do valor recebido.",
      "Entregue até 15 CH para um alvo. O doador paga 90% do valor recebido.",
      "Divida até 20 CH entre até dois alvos. O doador paga 80% do total recebido.",
      "Divida até 25 CH entre até dois alvos. O doador paga 80% do total recebido.",
      "Divida até 30 CH entre até três alvos. O doador paga 75% do total recebido."
    ],
    rules: "Uma ação de contato e uma transferência com desconto por rodada, sem acumular descontos. Cada alvo recebe até o espaço livre na reserva. Arredonde o custo para cima após somar o que os alvos receberam. Chakra recebido pode pagar técnicas próprias. Marque o saldo recebido até concluir o próximo descanso completo. Mudança de cena e descanso parcial preservam a marcação. Gaste primeiro o saldo marcado ao usar uma técnica. Só o saldo próprio pode pagar outra transferência. Um descanso completo concluído encerra a marcação. Transferência só recupera Chakra."
  }
];

const yangPrerequisites = {
  fluxo_chakra: ["fluxo-de-chakra", "Fluxo de Chakra"],
  canalizacao_fluida: ["canalizacao-fluida", "Canalização Fluida"],
  ...Object.fromEntries(yangASkills.map(skill => [skill.id, [skill.slug, skill.name]]))
};

for (const skill of yangASkills) {
  const passive = skill.cost === "Passiva";
  skillArticleMetadata[skill.slug] = {
    type: passive ? "Passiva de Yang" : "Técnica de Yang",
    activation: passive ? "Durante o tratamento" : "Uma ação por contato",
    cost: skill.cost,
    prerequisites: skill.requires.map(({ id, level }) => {
      if (!id) return { name: "Nível de personagem", level, plain: true };
      const [slug, name] = yangPrerequisites[id];
      return { id: slug, name, level };
    })
  };
  chakraSkillArticles.push({
    id: skill.slug, name: skill.name, category: "Skill · Chakra · Yang", status: "Aprovada",
    summary: skill.summary,
    facts: { "Estágios": "5", "Compra": "1 Perk por estágio" },
    sections: [
      ["Estágios", skill.stages.map((effect, i) => "Nível " + (i + 1) + " — " + effect).join(" ")],
      ["Regras de uso", skill.rules],
      ...(skill.id === "transferencia_de_chakra" ? [[
        "Exemplo", "No estágio 5, distribuir 12, 10 e 8 CH a três aliados custa 23 CH ao doador. Se os aliados mudarem de cena antes de um descanso completo, os saldos recebidos continuam marcados."
      ]] : [])
    ],
    related: skill.requires.filter(({id}) => id).map(({id}) => yangPrerequisites[id][0])
  });
}
