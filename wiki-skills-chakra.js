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
    summary: "Complexidade 1–5. Básico 3 reduz o treino de D e dos ranks superiores em um filler, a partir do nível 3.",
    facts: { "Estágios": "5", "Complexidade": "1 / 2 / 3 / 4 / 5", "Aprendizado": "D em 1 filler e C em 2 com Básico 3" },
    sections: [
      ["Nível e treino", "O nível do personagem libera o Rank. Moldar Chakra reduz o número de fillers. Cada filler ensina um único Jutsu, com mínimo de um filler por técnica."],
      ["Estágios", "A Complexidade de Molde vai de 1–5. Básico 3 reduz o treino de D e dos ranks superiores em um filler, a partir do nível 3."],
      ["Exemplo", "Um personagem de nível 11 com Básico 3 pode aprender um Jutsu C em dois fillers. O Rank C abre no nível 8."],
      ["Contagem base", "E pede 1 filler, D pede 2, C pede 3, B pede 4, A pede 5 e S pede 6. A criação de Jutsu tem base de 5 fillers. Consulte a tabela de aprendizado para os descontos."],
      ["Limites", "O Molde reduz o tempo de treino. O gasto de chakra, dano, alcance, duração e número de alvos seguem a ficha do Jutsu."]
    ], related: ["moldar-chakra-intermediario", "selos-de-mao"]
  },
  {
    id: "moldar-chakra-intermediario", name: "Moldar Chakra Intermediário", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Básico 5 permite comprar Intermediário. O nível do personagem libera o Rank do Jutsu. Só o estágio 1 de Intermediário reduz os fillers.",
    facts: { "Estágios": "5", "Complexidade": "6 / 7 / 8 / 9 / 10", "Aprendizado": "Rank C em 1 filler a partir do nível 8" },
    sections: [
      ["Estágios","1 — Complexidade 6. A partir do nível 8, desconte 1 filler do treino de Rank C ou superior, uma única vez. 2 — Complexidade 7. O desconto continua o mesmo. 3 — Complexidade 8. O desconto continua o mesmo. 4 — Complexidade 9. O desconto continua o mesmo. 5 — Complexidade 10. O desconto continua o mesmo."],
      ["Exemplo de Rank C","No nível 8, um Jutsu C começa com 3 fillers. Básico 3 reduz para 2. Com Básico 5 e Intermediário 1, sobra 1 filler, que já é a prova final."],
      ["Requisito da técnica","Se a ficha do Jutsu exigir Complexidade 8, você precisa de Intermediário 3. O treino desse Jutsu C continua em 1 filler."],
      ["Fillers por Rank","Com Intermediário 1 a 5 e o nível exigido pelo Rank, E, D e C levam 1 filler cada, B leva 2, A leva 3 e S leva 4."],
      ["Limites","Cada filler ensina um único Jutsu. Criar um Jutsu exige 5 fillers, sem desconto de Molde. As propriedades do Jutsu dependem da ficha e das especializações."],
    ], related: ["moldar-chakra-basico", "moldar-chakra-avancado", "manipulacao-refinada"]
  },
  {
    id: "moldar-chakra-avancado", name: "Moldar Chakra Avançado", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Complexidade 11–15. Avançado 1 reduz o treino de B e dos ranks superiores em mais um filler, a partir do nível 15.",
    facts: { "Estágios": "5", "Complexidade": "11 / 12 / 13 / 14 / 15", "Aprendizado": "B em 1 filler com Avançado 1" },
    sections: [
      ["Nível e treino", "O nível do personagem libera o Rank. Moldar Chakra reduz o número de fillers. Cada filler ensina um único Jutsu, com mínimo de um filler por técnica."],
      ["Estágios", "A Complexidade de Molde vai de 11–15. Avançado 1 reduz o treino de B e dos ranks superiores em mais um filler, a partir do nível 15."],
      ["Exemplo", "No nível 15, um Jutsu B leva dois fillers com Intermediário 1 ou um com Avançado 1."],
      ["Limites", "Complexidade representa estrutura, não potência. Um Jutsu simples pode ser poderoso por sua ficha sem exigir Complexidade 15."]
    ], related: ["moldar-chakra-intermediario", "mestre-do-molde"]
  },
  {
    id: "mestre-do-molde", name: "Mestre do Molde", category: "Skill · Chakra · Fundamentos · Molde", status: "Aprovada",
    summary: "Complexidade 16–20. Mestre do Molde 1 reduz o treino de A e S em mais um filler a partir do nível 25. O estágio 5 reduz o treino de S a um filler no nível 35.",
    facts: { "Estágios": "5", "Complexidade": "16 / 17 / 18 / 19 / 20", "Aprendizado": "A em 1 filler com Mestre 1 e S em 1 com Mestre 5" },
    sections: [
      ["Nível e treino", "O nível do personagem libera o Rank. Moldar Chakra reduz o número de fillers. Cada filler ensina um único Jutsu, com mínimo de um filler por técnica."],
      ["Estágios", "A Complexidade de Molde vai de 16–20. Mestre do Molde 1 reduz o treino de A e S em mais um filler a partir do nível 25. O estágio 5 reduz o treino de S a um filler no nível 35."],
      ["Exemplo", "No nível 35, um Jutsu S leva dois fillers com Mestre 1 ou um com Mestre 5."],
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
      ["Para chamar um animal", "Você precisa de três coisas: contrato com a família, registrado pela ADM na sua ficha; esta Skill no estágio 1 ou mais; e a Técnica de Invocação (Kuchiyose), Jutsu de rank C que se aprende a partir do nível 8. Só o contrato, ou só a Skill, não basta."],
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
    facts: { "Estágios": "5", "Complexidade de Selo": "1 / 2 / 3 / 4 / 5", "Rank": "Segue o nível do personagem e a ficha" },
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

const yangBSkills = [
  {
    id: "costurar_tecido_com_chakra", slug: "costurar-tecido-com-chakra", name: "Costurar Tecido com Chakra",
    requires: [{ id: "costurar_tecido_basico", level: 3 }, { id: "fluxo_chakra", level: 4 }],
    cost: "12 / 14 / 16 / 18 / 22 CH por ação",
    summary: "Interrompe sangramento sem recuperar HP.",
    stages: [
      "12 CH — Feche um corte em pele ou músculo exposto sem fio físico.",
      "14 CH — A sutura muscular suporta corrida e esforço comum.",
      "16 CH — Feche um foco de sangramento interno acessível e identificado.",
      "18 CH — A sutura interna suporta corrida. Novo impacto pode causar outra lesão.",
      "22 CH — Feche dois focos internos acessíveis e identificados no mesmo paciente."
    ],
    rules: "Costurar Tecido Básico 5 fecha dois cortes comuns por 10 CH. A costura com Chakra trata sangramento interno a partir do estágio 3. Um foco inacessível ou órgão rompido exige cirurgia.",
    examples: [
      "Feche o corte exposto no antebraço de um aliado.",
      "Suture a coxa antes de o paciente correr para a saída.",
      "Controle um sangramento interno localizado no músculo.",
      "Suture o foco interno antes de uma retirada em corrida.",
      "Feche dois focos musculares internos de um aliado na mesma ação."
    ]
  },
  {
    id: "recuperacao_ossea_com_chakra", slug: "recuperacao-ossea-com-chakra", name: "Recuperação Óssea com Chakra",
    requires: [{ id: "emendar_ossos_com_itens", level: 2 }, { id: "fluxo_chakra", level: 4 }],
    cost: "12 / 14 / 18 / 22 / 26 CH por ação",
    summary: "Estabiliza uma fratura por aplicação sem recuperar HP.",
    stages: [
      "12 CH — Estabilize uma fratura simples de dedo, mão ou pé.",
      "14 CH — Estabilize uma fratura simples de braço ou perna para transporte.",
      "18 CH — Consolide provisoriamente uma fratura simples alinhada para uso leve na mesma cena.",
      "22 CH — Estabilize dois fragmentos principais acessíveis e alinhados para transporte protegido.",
      "26 CH — Consolide uma fratura simples de membro alinhado. Uso normal fora de combate após a cena e esforço pesado após descanso completo."
    ],
    rules: "Emendar Ossos com Itens custa 10 CH e uma tala. Esta perk dispensa a tala. Na fratura exposta, trate ferida e sangramento separadamente. Perda óssea extensa fica fora do alcance.",
    examples: [
      "Estabilize um dedo fraturado antes da retirada.",
      "Prepare um aliado com a perna fraturada para transporte.",
      "Com o braço já alinhado, o paciente consegue segurar um mapa.",
      "Estabilize os dois fragmentos alinhados do antebraço antes de usar a maca.",
      "Após a cena, o paciente pode caminhar normalmente. A corrida intensa espera o descanso completo."
    ]
  },
  {
    id: "regeneracao_avancada", slug: "regeneracao-avancada", name: "Regeneração Avançada",
    requires: [{ id: "recuperacao_ossea_com_chakra", level: 3 }, { id: "costurar_tecido_com_chakra", level: 3 }, { id: "fluxo_chakra", level: 5 }],
    cost: "18 / 22 / 26 / 30 / 34 CH por ação",
    summary: "Recupera HP de lesões profundas estabilizadas no próprio corpo ou em um aliado.",
    stages: [
      "18 CH — Cure 20 HP de lesão muscular profunda.",
      "22 CH — Cure 25 HP. Inclui contusão profunda.",
      "26 CH — Cure 30 HP. Inclui tecido após sutura interna.",
      "30 CH — Cure 35 HP. Inclui tecido ao redor de uma fratura estabilizada.",
      "34 CH — Cure 40 HP. Inclui lesão interna estabilizada por cirurgia."
    ],
    rules: "Controle o sangramento antes da cura. Respeite o HP máximo. Por paciente e cena, até duas aplicações somando Superficial e Avançada, com no máximo uma Avançada, mesmo trocando de médico. Sutura, estabilização óssea e cirurgia ficam fora desse limite.",
    examples: [
      "Após controlar o sangramento muscular, você passa de 30 para 50 de 80 HP.",
      "Uma aliada com contusão estabilizada passa de 30 para 55 de 80 HP.",
      "Após sutura interna, o paciente passa de 30 para 60 de 80 HP.",
      "Após estabilizar a fratura, o paciente passa de 30 para 65 de 80 HP.",
      "Após cirurgia, o paciente passa de 30 para 70 de 80 HP."
    ]
  },
  {
    id: "cirurgia_isolada", slug: "cirurgia-isolada", name: "Cirurgia Isolada",
    requires: [{ id: "regeneracao_avancada", level: 1 }],
    cost: "12 / 16 / 22 / 26 / 32 CH pelo procedimento",
    summary: "Estabiliza lesões internas em duas ações consecutivas sem devolver HP.",
    stages: [
      "12 CH — Remova um fragmento acessível de ferimento profundo estabilizado.",
      "16 CH — Controle um foco interno fora do alcance da sutura comum.",
      "22 CH — Estabilize uma lesão de órgão acessível e preserve a função restante.",
      "26 CH — Uma vez por operação, vença o confronto de CTR para retomar na próxima ação sem novo pagamento.",
      "32 CH — Estabilize até dois focos internos diagnosticados e acessíveis no mesmo paciente."
    ],
    rules: "Exige diagnóstico, instrumentos, campo protegido e contato. Pague ao iniciar. Use uma ação em cada uma de duas rodadas consecutivas. A retomada exige condições de continuar operando.",
    examples: [
      "Retire um fragmento de metal de um ferimento já estabilizado.",
      "Controle um sangramento profundo que a sutura não alcança.",
      "Estabilize a lesão de um órgão sem restaurar a função perdida.",
      "Após uma interrupção, vença o confronto de CTR e retome a operação na próxima ação.",
      "Estabilize dois focos internos confirmados em uma única operação."
    ]
  },
  {
    id: "Mestre da Medicina", slug: "mestre-da-medicina", name: "Mestre da Medicina",
    requires: [{ id: "regeneracao_avancada", level: 4 }, { id: "cirurgia_isolada", level: 4 }],
    cost: "0 CH adicional",
    summary: "Passiva que melhora o diagnóstico e a condução do tratamento.",
    stages: [
      "+1 INT em um confronto de diagnóstico por paciente por cena.",
      "Ao concluir o diagnóstico, identifique qual lesão conhecida tratar primeiro.",
      "O bônus sobe para +2 INT no total. Evidência independente permite apontar um segundo foco suspeito para confirmação.",
      "Mantenha o bônus de diagnóstico e receba +1 CTR em uma interrupção cirúrgica por cena.",
      "Uma vez por cena, reduza em 5 CH o custo de uma Regeneração Avançada ou Cirurgia Isolada."
    ],
    rules: "Exige exame acessível. Use apenas o maior bônus de manutenção aplicável. O desconto não acumula com outros.",
    examples: [
      "Um modificador de INT +2 passa a +3 no diagnóstico.",
      "Entre um corte leve e uma hemorragia interna confirmada, priorize a hemorragia.",
      "INT +2 passa a +4. Um indício independente sugere outro foco a investigar.",
      "CTR +1 passa a +2 para resistir à interrupção da cirurgia.",
      "Uma cirurgia de estágio 3 custa 17 CH em vez de 22 CH."
    ]
  }
];

for (const skill of yangBSkills) {
  const passive = skill.id === "Mestre da Medicina";
  skill.rules = "Use qualquer estágio aprendido e pague só o custo escolhido. " + skill.rules;
  if (!passive) skill.rules += " Um paciente por contato.";
}

const yangSkills = [...yangASkills, ...yangBSkills];
const yangPrerequisites = {
  fluxo_chakra: ["fluxo-de-chakra", "Fluxo de Chakra"],
  canalizacao_fluida: ["canalizacao-fluida", "Canalização Fluida"],
  ...Object.fromEntries(yangSkills.map(skill => [skill.id, [skill.slug, skill.name]]))
};

for (const skill of yangSkills) {
  const passive = skill.cost === "Passiva" || skill.id === "Mestre da Medicina";
  skillArticleMetadata[skill.slug] = {
    type: passive ? "Passiva de Yang" : "Técnica de Yang",
    activation: passive ? "Durante o tratamento" : skill.id === "cirurgia_isolada" ? "Duas ações por contato" : "Uma ação por contato",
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
      ...(skill.examples ? [["Exemplos por estágio", skill.examples.map((example, i) => "Nível " + (i + 1) + " — " + example).join(" ")]] : []),
      ...(skill.id === "transferencia_de_chakra" ? [[
        "Exemplo", "No estágio 5, distribuir 12, 10 e 8 CH a três aliados custa 23 CH ao doador. Se os aliados mudarem de cena antes de um descanso completo, os saldos recebidos continuam marcados."
      ]] : [])
    ],
    related: skill.requires.filter(({id}) => id).map(({id}) => yangPrerequisites[id][0])
  });
}
