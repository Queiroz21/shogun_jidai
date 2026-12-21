const [wallReference, ...kekkaiEntries] = kekkaiArticles;

const sourceArticles = archiveJutsu.map(entry => {
  const draft = jutsuDrafts[entry.id];
  const sourceFacts = {
    "Rank na fonte": entry.rank || "Não informado",
    "Origem": entry.media.join(", ") || "Não informada",
    "Afinidade": entry.elements.join(", ") || "Não informada",
    ...entry.facts
  };
  return {
    ...entry,
    ...draft,
    category: ["Jutsu", ...entry.styles].join(" · "),
    status: draft ? "Proposta de teste" : "Referência do acervo",
    restricted: entry.restrictions.length > 0,
    summary: draft?.summary ?? entry.styles.join(" · "),
    facts: draft ? { ...sourceFacts, "Custo e dano no RPG": "Em revisão" } : sourceFacts,
    sections: [
      ...(draft?.sections ?? []),
      ...(entry.restrictions.length ? [["Restrições na fonte", entry.restrictions.map(([label, value]) => label + " — " + value).join(". ")]] : []),
      ["Referência no acervo", entry.reference]
    ],
    related: draft?.related ?? []
  };
});

const articles = [
  {
    id: "parede-de-agua",
    name: "Formação da Parede de Água",
    japanese: "Suiton: Suijinheki",
    source: "https://naruto.fandom.com/wiki/Water_Release:_Water_Formation_Wall",
    color: "chakra",
    category: "Jutsu · Suiton · Defesa",
    styles: ["Ninjutsu", "Kekkai"],
    media: wallReference.media,
    rank: wallReference.rank,
    element: wallReference.element,
    uses: wallReference.uses,
    restricted: wallReference.restricted,
    summary: "Ergue uma barreira de água para interceptar ameaças compatíveis.",
    facts: {
      "Rank na fonte": wallReference.facts["Rank na fonte"],
      "Origem": wallReference.facts.Origem,
      "Selos": "5 na versão completa ou 1 na variante de Tobirama",
      "Aplicação": "Barreira",
      "Alcance": "1–5 m",
      "Aplicação em combate": "Barreira de água para interceptação"
    },
    sections: [
      ["Execução", "Erga uma cúpula ou muralha de água para interceptar ataques do exterior."],
      ...wallReference.sections.slice(0, 3)
    ],
    related: ["selos-de-mao"]
  },
  {
    id: "chicote-de-agua",
    name: "Chicote do Fluxo de Água",
    japanese: "Suiton: Ryūsuiben",
    source: "https://naruto.fandom.com/wiki/Water_Release:_Running_Water_Whip",
    color: "chakra",
    category: "Jutsu · Suiton · Ataque sustentado",
    styles: ["Ninjutsu"],
    media: ["Jogo"],
    element: "Água",
    summary: "Sustenta um chicote de água que causa dano por turno e restringe levemente o movimento do alvo retido.",
    facts: {
      "Selos": "Cobra → Tigre",
      "Aplicação": "Técnica externa sustentada",
      "Alcance": "1–5 m",
      "Efeito": "Retenção corporal"
    },
    sections: [
      ["Execução", "O usuário forma um chicote flexível de água e pode mantê-lo ativo sobre o alvo."]
    ],
    related: ["canalizacao-fluida", "fluxo-de-chakra"]
  },
  {
    id: "selos-de-mao",
    name: "Distribuição de Selos de Mão",
    category: "Skill · Fundamentos de Chakra",
    summary: "Reduz a sequência de selos e libera formas específicas de execução.",
    facts: { "Estágios": "5", "Mínimo normal": "1 selo", "Etapa afetada": "Preparação" },
    sections: [
      ["Estágios 1 a 3", "Reduza até um, dois ou três selos, respectivamente, até o mínimo de um."],
      ["Estágio 4", "Reduza em até quatro os selos da técnica, até o mínimo de um. Quando a ficha de uma invocação, selamento ou deslacre permitir execução por contato, você pode realizá-la encostando a palma na superfície indicada."],
      ["Estágio 5", "Reduza até cinco selos, até o mínimo de um. Quando a técnica admitir execução com uma mão, use essa opção se restar um único selo."],
      ["Exemplo de mesa", "Um objeto a dois quadrados está a quatro metros em linha reta. Para usar a exceção de execução pela palma, o personagem precisa primeiro alcançar a superfície indicada."]
    ],
    related: ["parede-de-agua"]
  },
  {
    id: "canalizacao-micro",
    name: "Canalização Micro",
    category: "Skill · Fundamentos de Chakra",
    summary: "Define a distância de aplicação direta de Chakra em técnicas compatíveis.",
    facts: { "Estágios": "5", "Escala de teste": "1 quadrado = 2 m", "Alcance": "1 a 5 quadrados" },
    sections: [
      ["Alcance por estágio", "Estágio 1: 2 m. Estágio 2: 4 m. Estágio 3: 6 m. Estágio 4: 8 m. Estágio 5: 10 m."],
      ["Aplicação", "Use a distância da Skill quando a técnica exigir aplicação direta de Chakra fora do corpo. Técnicas de contato exigem contato. Projéteis usam o alcance registrado na própria ficha."],
      ["Exemplo de mesa", "Para um alvo a três quadrados em linha reta, uma técnica de aplicação direta fica fora de alcance no estágio 2 e entra no alcance no estágio 3. A medição diagonal ainda está em revisão."]
    ],
    related: ["fluxo-de-chakra", "canalizacao-fluida"]
  },
  {
    id: "chakra-nos-pes",
    name: "Chakra nos Pés",
    category: "Skill · Fundamentos de Chakra",
    summary: "Permite atravessar superfícies que exigem aderência ou sustentação com Chakra.",
    facts: { "Estágios": "5", "Aplicação": "Corporal", "Controle sob pressão": "CTR" },
    sections: [
      ["Estágios 1 e 2", "O primeiro estágio permite escalar com aderência. O segundo permite caminhar sobre água calma."],
      ["Estágios 3 a 5", "No terceiro, aplique aderência com as mãos ou outras partes do corpo. No quarto, atravesse superfícies instáveis. No quinto, corra à velocidade normal em superfícies compatíveis."],
      ["Exemplo de mesa", "Uma onda ameaça a sustentação e pode exigir CTR. Uma vez firme, a tentativa de escapar de um golpe segue o confronto de evasão aplicável."]
    ],
    related: ["fluxo-de-chakra"]
  },
  {
    id: "fluxo-de-chakra",
    name: "Fluxo de Chakra",
    category: "Skill · Fundamentos de Chakra",
    summary: "Define onde o usuário consegue sustentar uma aplicação de Chakra.",
    facts: { "Estágios": "5", "Pré-requisito atual": "Canalização Micro 3" },
    sections: [
      ["Estágios 1 a 3", "Sustente Chakra em ferramenta compatível, depois no próprio corpo e, por fim, em uma técnica contínua pelo tempo previsto na ficha."],
      ["Estágios 4 e 5", "No quarto estágio, sustente Chakra em outro ser vivo quando a técnica permitir. No quinto, a proposta é mudar o ponto de aplicação no mesmo alvo ou meio quando a ficha prever esse ajuste."],
      ["Exemplo de mesa", "Sustentar Chakra em uma arma habilita revestimentos compatíveis. Bônus de corte, dano ou efeito elemental vêm da técnica aplicada à arma."]
    ],
    related: ["canalizacao-micro", "canalizacao-fluida"]
  },
  {
    id: "canalizacao-fluida",
    name: "Canalização Fluida",
    category: "Skill · Fundamentos de Chakra",
    summary: "Amplia as opções de movimento e duração durante a manutenção externa.",
    facts: { "Estágios": "5", "Pré-requisito atual": "Canalização Micro 2" },
    sections: [
      ["Estágios 1 e 2", "Redirecione uma técnica externa sustentada. No segundo estágio, faça um reposicionamento curto durante a manutenção."],
      ["Estágios 3 a 5", "No terceiro estágio, libere a primeira extensão de duração prevista pela técnica. No quarto, mantenha a técnica enquanto se desloca normalmente, dentro dos limites dela. No quinto, use as extensões adicionais que a ficha permitir."],
      ["Exemplo de mesa", "Um chicote sustentado permite uma extensão de duração e deslocamento do usuário. Canalização Fluida 3 libera a extensão; no estágio 4, o usuário também pode caminhar normalmente enquanto paga a manutenção. Isso não concede outro ataque com o chicote."],
      ["Manutenção e dano", "A ficha de cada Jutsu registra o custo, o limite de duração e o efeito por turno. Quando uma técnica exige uma ação para atacar, manter a técnica apenas a deixa disponível para esse ataque."]
    ],
    related: ["fluxo-de-chakra", "chicote-de-agua"]
  },
  ...(typeof chakraSkillArticles === "undefined" ? [] : chakraSkillArticles),
  ...(typeof elementalSkillArticles === "undefined" ? [] : elementalSkillArticles),
  ...(typeof doujutsuSkillArticles === "undefined" ? [] : doujutsuSkillArticles),
  ...(typeof mentalSkillArticles === "undefined" ? [] : mentalSkillArticles),
  ...(typeof physicalSkillArticles === "undefined" ? [] : physicalSkillArticles),
  ...(typeof fuinjutsuArticles === "undefined" ? [] : fuinjutsuArticles),
  ...kekkaiEntries,
  ...sourceArticles
];
