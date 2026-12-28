const [wallReference, ...kekkaiEntries] = kekkaiArticles;

// Nome japonês de cada jutsu (wiki-nomes.js) e a escrita sem vogal longa, que é a mais usada: "Gatsuuga" também vale como "Gatsuga".
const nomeCurto = nome => nome.normalize("NFD").replace(/\p{M}/gu, "").replace(/uu/gi, "u").replace(/o[uo]/gi, "o");
function nomesDoJutsu({ id, name, japanese, aliases = [] }) {
  const japones = (typeof jutsuNomes !== "undefined" && jutsuNomes[id]) || japanese;
  if (!japones) return {};
  const outros = [...aliases, japanese, nomeCurto(japones)];
  return { japanese:japones === name ? "" : japones, aliases:[...new Set(outros)].filter(nome => nome && nome !== name && nome !== japones) };
}

// Regras do RPG que valem para um jutsu do acervo, além do que a fonte informa.
const regrasDoRpg = {
  "acervo-tecnica-de-invocacao": [["Para chamar um animal", "Este Jutsu é de rank C e se aprende a partir do nível 8. Além dele, você precisa do contrato com a família, registrado pela ADM na sua ficha, e da Skill Invocação Menor 1 ou mais. O Jutsu sozinho não cria contrato."]]
};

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
    ...nomesDoJutsu(entry),
    ...draft,
    category: ["Jutsu", ...entry.styles].join(" · "),
    status: draft?.status ?? (draft ? "Proposta de teste" : "Referência do acervo"),
    restricted: entry.restrictions.length > 0,
    summary: draft?.summary ?? entry.styles.join(" · "),
    facts: draft ? { ...sourceFacts, "Custo e dano no RPG": "Em revisão", ...draft.facts } : sourceFacts,
    sections: [
      ...(regrasDoRpg[entry.id] ?? []),
      ...(draft?.sections ?? []),
      ...(entry.restrictions.length ? [["Restrições na fonte", entry.restrictions.map(([label, value]) => label + " — " + value).join(". ")]] : []),
      ["Referência no acervo", entry.reference]
    ],
    related: draft?.related ?? (regrasDoRpg[entry.id] ? ["invocacao-menor"] : [])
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
    facts: { "Estágios": "5", "Escala": "1 quadrado = 2 m", "Linha reta": "2 / 4 / 6 / 8 / 10 quadrados", "Diagonal": "1 / 2 / 3 / 4 / 5 quadrados" },
    sections: [
      ["Alcance em linha reta", "Os estágios alcançam 2, 4, 6, 8 ou 10 quadrados, equivalentes a 4, 8, 12, 16 ou 20 metros."],
      ["Diagonal e percurso misto", "A diagonal sempre consome o dobro do alcance e, portanto, alcança metade dos quadrados, arredondando para baixo. Em um percurso misto, cada casa reta consome 1 ponto e cada casa diagonal consome 2."],
      ["Aplicação", "Use a distância da Skill quando uma técnica exigir aplicação direta de Chakra fora do corpo. O alcance efetivo é o menor entre Canalização Micro, a técnica, o equipamento ou mecanismo e as condições da cena. Técnicas de contato continuam exigindo contato; projéteis usam o alcance da própria ficha."],
      ["Usos compatíveis", "Pode atender fios de Chakra de marionete, manipulação de fios, transferência médica, armadilhas, selos preparados, revestimento remoto e redes sensoriais quando a técnica ou o mecanismo permitir."],
      ["Exemplo de mesa", "No estágio 3, o limite é 6 casas retas ou 3 diagonais. Também seria válido percorrer 2 casas retas e 2 diagonais, consumindo 2 + 4 = 6 pontos de alcance."],
      ["Limites", "Não atravessa paredes, não concede percepção remota e não aumenta dano, força, área, duração ou alvos. Também não substitui Fluxo de Chakra nem Canalização Fluida."]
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
      ["Ativação e manutenção", "A referência aprovada é 5 Chakra para ativar e 2 Chakra por turno durante combate. Fora de combate, a narração pode agrupar a manutenção quando não houver pressão ou disputa."],
      ["Exemplo de mesa", "Uma onda ameaça a sustentação e pode exigir CTR. Uma vez firme, a tentativa de escapar de um golpe segue o confronto de evasão aplicável."],
      ["Limites", "Não concede voo, ação adicional nem bônus de deslocamento. Lava, ácido, espinhos e outras superfícies destrutivas continuam causando suas consequências."]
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
      ["Estágios 1 a 3", "Direcione Chakra para uma ferramenta ou objeto compatível, depois pelo próprio corpo e, no terceiro estágio, por uma forma externa ou construção compatível."],
      ["Estágios 4 e 5", "No quarto estágio, direcione Chakra para outro ser vivo quando a técnica permitir. No quinto, mude o ponto de aplicação dentro do mesmo alvo, objeto ou meio quando a ficha autorizar."],
      ["Exemplo de mesa", "Sustentar Chakra em uma arma habilita revestimentos compatíveis. Bônus de corte, dano ou efeito elemental vêm da técnica aplicada à arma."],
      ["Limites", "Não amplia duração, dano ou número de alvos e não permite sustentar duas técnicas incompatíveis."]
    ],
    related: ["canalizacao-micro", "canalizacao-fluida"]
  },
  {
    id: "canalizacao-fluida",
    name: "Canalização Fluida",
    category: "Skill · Fundamentos de Chakra",
    summary: "Amplia as opções de movimento e duração durante a manutenção externa.",
    facts: { "Estágios": "5", "Pré-requisitos": "Fluxo de Chakra 2 e Canalização Micro 3" },
    sections: [
      ["Estágios 1 e 2", "Redirecione a orientação de uma técnica externa sustentada. No segundo estágio, reposicione a aplicação em uma casa válida sem trocar de alvo."],
      ["Estágios 3 a 5", "No estágio 3, você pode usar a primeira extensão de duração prevista na ficha do jutsu quando a duração normal terminar. No estágio 4, você pode se mover normalmente durante a manutenção se a técnica permitir. No estágio 5, você pode usar as extensões adicionais previstas na ficha."],
      ["Exemplo hipotético com a Esfera de Água", "Imagine que a ficha diga apenas “duração de 2 a 3 turnos”. A esfera termina no máximo no 3º turno. Se a ficha também permitir uma extensão de 1 turno e a esfera durar 3 turnos, Canalização Fluida 3 libera o 4º. Para chegar ao 5º nesse exemplo, a ficha teria de permitir outra extensão de 1 turno e você precisaria de Canalização Fluida 5."],
      ["Quando pagar a manutenção?", "Se a ficha cobrar chakra por turno ativo, pague também durante a duração normal. Se cobrar apenas pela extensão, pague ao estender a técnica. O custo e a duração de cada extensão seguem a ficha do jutsu."],
      ["Exemplo de mesa", "Um chicote sustentado permite uma extensão de duração e deslocamento do usuário. Canalização Fluida 3 libera a extensão; no estágio 4, o usuário também pode caminhar normalmente enquanto paga a manutenção. Isso não concede outro ataque com o chicote."],
      ["Manutenção e dano", "A ficha de cada Jutsu registra o custo, o limite de duração e o efeito por turno. Quando uma técnica exige uma ação para atacar, manter a técnica apenas a deixa disponível para esse ataque."]
    ],
    related: ["fluxo-de-chakra", "chicote-de-agua"]
  },
  ...(typeof chakraSkillArticles === "undefined" ? [] : chakraSkillArticles),
  ...(typeof elementalSkillArticles === "undefined" ? [] : elementalSkillArticles),
  ...(typeof elementalExpansionSkillArticles === "undefined" ? [] : elementalExpansionSkillArticles),
  ...(typeof doujutsuSkillArticles === "undefined" ? [] : doujutsuSkillArticles),
  ...(typeof mentalSkillArticles === "undefined" ? [] : mentalSkillArticles),
  ...(typeof physicalSkillArticles === "undefined" ? [] : physicalSkillArticles),
  ...(typeof fuinjutsuArticles === "undefined" ? [] : fuinjutsuArticles),
  ...kekkaiEntries,
  ...sourceArticles
];

// Jutsu que só existe nos jogos: a página avisa em vermelho que ele depende da ADM.
for (const article of articles) {
  if (!article.category.startsWith("Jutsu") || article.media?.length !== 1 || article.media[0] !== "Jogo") continue;
  article.gameOnly = true;
  article.facts = { "Autorização": "Só com o ok da ADM (jutsu que só existe nos jogos)", ...article.facts };
}

// Técnicas que ficam sem Rank por decisão da ADM, com o motivo e a skill que as representa.
const jutsusWithoutRank = {
  "acervo-audicao-sobre-humana": { text: "Não tem Rank: no RPG, este sentido é uma skill da árvore.", skill: "audicao-agucada" },
  "acervo-olfato-agucado": { text: "Não tem Rank: no RPG, este sentido é uma skill da árvore.", skill: "olfato-agucado" },
  "acervo-tecnica-de-insetos-parasitas-destrutivos": { text: "Não tem Rank: todo Aburame nasce com esta técnica, sem treino, e é ela que permite aprender as outras do clã. O ataque simples custa 16 CH e infesta o alvo: 8 HP por turno, durante 3 turnos. Acerto: CTR contra AGI. Só uma infestação por alvo." }
};
for (const [id, rankNote] of Object.entries(jutsusWithoutRank)) {
  const article = articles.find(entry => entry.id === id);
  if (article) Object.assign(article, { rankNote, status: "Aprovada", facts: { "Rank no RPG": rankNote.text, ...article.facts } });
}

// Clã do jutsu e quem o usa na obra (wiki-origem.js). Sem o arquivo, os artigos abrem como antes.
if (typeof jutsuOrigem !== "undefined") {
  const pessoas = indices => (indices ?? []).map(indice => jutsuOrigem.pessoas[indice]);
  const resumo = lista => {
    const nomes = lista.slice(0, 5).map(([nome]) => nome).join(", ");
    return lista.length > 5 ? `${nomes} e mais ${lista.length - 5}` : nomes;
  };
  for (const article of articles) {
    if (!article.category.startsWith("Jutsu")) continue;
    const dados = jutsuOrigem.jutsus[article.id] ?? {};
    const clas = dados.clas ?? [];
    const copias = new Set(pessoas(dados.copias).map(([nome]) => nome));
    const [obra, jogos] = [dados.obra, dados.jogos].map(indices => {
      const lista = pessoas(indices);
      // Quem é do clã do jutsu vem primeiro.
      return [...lista.filter(([, cla]) => clas.includes(cla)), ...lista.filter(([, cla]) => !clas.includes(cla))];
    });
    // Técnica que só existe nos jogos: a fonte nem sempre repete isso ao lado de cada nome.
    if (article.gameOnly) jogos.unshift(...obra.splice(0));
    const semUso = !dados.basico && !obra.length && !jogos.length;
    article.origem = { variacoes: dados.variacoes ?? [], clas, linhagem: dados.linhagem ?? [], obra, jogos, copias, basico: Boolean(dados.basico) };
    article.facts = {
      "Clã": clas.join(", ") || (semUso ? "Não informado" : "Nenhum clã específico"),
      ...(dados.linhagem ? { "Linhagem ligada a": dados.linhagem.join(", ") } : {}),
      "Usuários na obra": dados.basico ? "Jutsu básico, comum entre os ninjas"
        : obra.length ? resumo(obra) : jogos.length ? `${resumo(jogos)} (só nos jogos)` : "Não informados",
      ...article.facts
    };
  }
}
