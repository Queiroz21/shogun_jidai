const elementalSkillCatalogLoaded = true;

Object.assign(skillArticleMetadata, {
  "youton_dissolucao": { type: "Kekkei Genkai elemental", activation: "Em revisão", cost: "Em revisão", prerequisites: [] },
  "kekkei-genkai-em-manutencao": { type: "Bloco temporariamente bloqueado", activation: "Indisponível durante a manutenção", cost: "Nenhuma compra permitida", cooldown: "Não se aplica", prerequisites: [] },
  "afinidade-suiton": { type: "Passiva elemental", activation: "Ao aprender ou executar Suiton", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "criacao-de-agua": { type: "Passiva aplicada", activation: "Durante Jutsu Suiton que permita criar fonte", cost: "Recomendação-base de 10 Chakra por UA", prerequisites: [{ id: "afinidade-suiton", name: "Afinidade Suiton", level: 2 }] },
  "manipulacao-de-correntes": { type: "Passiva aplicada", activation: "Durante Jutsu de fluxo compatível", prerequisites: [{ id: "criacao-de-agua", name: "Criação de Água", level: 3 }] },
  "pressao-aquatica": { type: "Propriedade elemental", activation: "Durante Jutsu compatível", prerequisites: [{ id: "manipulacao-de-correntes", name: "Manipulação de Correntes", level: 3 }] },
  "alteracao-de-viscosidade": { type: "Passiva aplicada", activation: "Durante Jutsu Suiton compatível", prerequisites: [{ id: "criacao-de-agua", name: "Criação de Água", level: 3 }] },
  "liquido-pegajoso": { type: "Propriedade de campo", activation: "Durante Jutsu compatível", duration: "Conforme a ficha do Jutsu", prerequisites: [{ id: "alteracao-de-viscosidade", name: "Alteração de Viscosidade", level: 3 }] },
  "dominio-suiton": { type: "Maestria elemental", activation: "Integrada ao Suiton compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "pressao-aquatica", name: "Pressão Aquática", level: 5 }, { id: "liquido-pegajoso", name: "Líquido Pegajoso", level: 5 }] }
});

const elementalSkillArticles = [
  {
    id: "lamina-aquatica", name: "Lâmina Aquática", category: "Skill · Chakra Elemental · Suiton · Corte", status: "Aprovada",
    summary: "Aplica um fio cortante à água de um Jutsu Suiton compatível, na mesma ação de execução.",
    facts: { "Tipo": "Perk de modificação de Jutsu", "Estágios": "5", "Compra": "1 Perk por estágio", "Ativação própria": "Nenhuma", "CH, UA, dano e alcance": "Valores da ficha do Jutsu compatível" },
    sections: [
      ["Estágios", "1 — Forme um fio cortante na água do Jutsu. 2 — Estabilize o fio ao se mover, se a ficha permitir. 3 — Oriente o plano de corte ao executar, dentro da geometria permitida. 4 — Preserve o fio em uma mudança de trajetória prevista no Jutsu. 5 — Combine corte e pressão em uma única resolução se a ficha autorizar e você possuir Pressão Aquática 2."],
      ["Em combate", "Declare o Jutsu e a origem da água, confira as UA, o alcance e a trajetória, pague o CH e resolva a reação do alvo conforme a ficha. Se a técnica dispara uma onda, o fio vai com ela. Se usa uma lâmina mantida junto à mão, o corte é de contato. A perk não dispara um projétil sozinha, não concede ação extra e não soma dano por conta própria."],
      ["Validação na ficha", "Para usar esta perk, declare o nome do Jutsu aprendido e a cláusula da ficha que autoriza o corte. Se faltar a autorização, resolva o Jutsu na forma normal. Criação de Água oferece a fonte quando a técnica permitir. Pressão Aquática pode participar da combinação do estágio 5 nas condições escritas na ficha. Os verbetes de referência ilustram as duas formas de uso e não liberam a combinação automaticamente."],
      ["Exemplo", "Um Jutsu hipotético pede 1 UA e admite um corte horizontal em linha reta. Com Lâmina Aquática 3 você pode declarar a orientação autorizada ao lançar. Cobertura, guarda e reação do alvo continuam valendo. Uma curva só é possível se constar na ficha e você tiver Lâmina Aquática 4 para preservar o corte durante a curva."],
      ["Referências", "Ondas de Águas Cortantes exemplifica o disparo. Corte da Espada de Água exemplifica uma lâmina de contato. Consulte a ficha de cada técnica antes de aplicá-la."]
    ],
    related: ["criacao-de-agua", "pressao-aquatica", "acervo-estilo-agua-ondas-de-aguas-cortantes", "acervo-estilo-da-cachoeira-oculta-corte-da-espada-de-agua"]
  },
  {
    id: "afinidade-suiton", name: "Afinidade Suiton", category: "Skill · Chakra Elemental · Suiton", status: "Aprovada",
    summary: "Autoriza o aprendizado progressivo de Suiton e concede a Chave Suiton no estágio 5.",
    facts: { "Estágios": "5", "Rank Suiton máximo": "E / D / C / B / A", "Rank S": "Exige estágio 5, Domínio Suiton 5 e requisitos gerais", "Chave de KKG": "Estágio 5" },
    sections: [
      ["Estágios", "Nível 1 autoriza Suiton Rank E; nível 2, Rank D; nível 3, Rank C; nível 4, Rank B; nível 5, Rank A e a Chave Suiton. Rank S exige também Domínio Suiton 5, Mestre do Molde 5 e personagem nível 35."],
      ["Dupla verificação", "O nível do personagem libera o Rank geral. A Afinidade precisa permitir o mesmo Rank para o elemento escolhido. Moldar Chakra reduz a quantidade de fillers."],
      ["Exemplo", "No nível de personagem 10, Afinidade Suiton 3 e Molde Intermediário 2 permitem aprender Suiton Rank C dentro da Complexidade 7, desde que os demais requisitos sejam cumpridos."],
      ["Chave Suiton", "A Chave pode cumprir a parcela Suiton de uma KKG compatível, como Hyōton, Mokuton, Ranton ou Futton. A outra Chave, a origem válida e o ramo próprio continuam obrigatórios."],
      ["Limites", "Não cria água, não ensina Jutsu, não concede KKG e não aumenta dano ou Chakra."]
    ], related: ["criacao-de-agua", "dominio-suiton"]
  },
  {
    id: "criacao-de-agua", name: "Criação de Água", category: "Skill · Chakra Elemental · Suiton · Fundamento", status: "Aprovada",
    summary: "Permite que Jutsus compatíveis convertam Chakra em 1–5 Unidades de Água.",
    facts: { "Estágios": "5", "UA máximas": "1 / 2 / 3 / 4 / 5", "Custo-base recomendado": "10 Chakra por UA" },
    sections: [
      ["Unidade de Água", "UA é capacidade funcional, não volume universal. Cada Jutsu informa quantas UA exige, produz, ocupa e consome. A Skill não pode ser convertida diretamente em litros ou inundação."],
      ["Estágios", "Uma técnica compatível pode produzir até 1, 2, 3, 4 ou 5 UA. Ela paga o custo escrito na ficha; quando ausente, use a referência de 10 Chakra por UA."],
      ["Fonte existente", "A ficha informa quantas UA uma fonte ambiental substitui. Usar rio ou lago não concede controle sobre toda a água e não elimina automaticamente o custo restante."],
      ["Exemplo", "Um Jutsu exige três UA. Criação de Água 2 gera no máximo duas; o usuário precisa obter ao menos uma de fonte válida ou não consegue executar aquela versão."],
      ["Permanência", "Água criada dissipa em até dez minutos após o fim da sustentação ou da cena, salvo Jutsu que declare permanência. Isso impede produção econômica infinita."],
      ["Limites", "Não causa dano, não ocupa casas e não molha alvos sem uma técnica que aplique a água."]
    ], related: ["afinidade-suiton", "manipulacao-de-correntes", "alteracao-de-viscosidade"]
  },
  {
    id: "manipulacao-de-correntes", name: "Manipulação de Correntes", category: "Skill · Chakra Elemental · Suiton · Fluxo", status: "Aprovada",
    summary: "Controla direção e continuidade de água existente em até 1–5 casas conectadas.",
    facts: { "Estágios": "5", "Casas conectadas": "1 / 2 / 3 / 4 / 5", "Atributo sob disputa": "CTR" },
    sections: [
      ["Estágios", "Uma técnica compatível pode manipular água em uma, duas, três, quatro ou cinco casas conectadas. As casas precisam formar trajetória contínua a partir da fonte ou do Jutsu."],
      ["Confronto", "Quando duas pessoas disputarem a mesma massa de água, compare CTR, estágio pertinente e propriedades. Vencer controla apenas a parcela abrangida pela própria técnica."],
      ["Exemplo", "No nível 3, uma corrente pode contornar uma pedra por três casas conectadas se o Jutsu autorizar mudança de direção. Isso não aumenta seu alcance total nem seu dano."],
      ["Limites", "Não empurra, corta, prende ou causa dano sozinha. Essas funções exigem Pressão Aquática, viscosidade ou efeito da ficha."]
    ], related: ["criacao-de-agua", "pressao-aquatica"]
  },
  {
    id: "pressao-aquatica", name: "Pressão Aquática", category: "Skill · Chakra Elemental · Suiton · Pressão", status: "Aprovada",
    summary: "Amplia o empurrão dos Suiton compatíveis em uma casa, até duas casas no total.",
    facts: { "Estágios": "5", "Limite deste empurrão": "2 casas no total", "Confronto": "POT contra CON após acerto pleno" },
    sections: [
      ["Estágios", "1 — Dispute o empurrão extra com POT contra CON. 2 — Some +1 ao modificador de POT nessa disputa. 3 — O bônus total passa a +2. 4 — O bônus total passa a +3. 5 — O bônus total passa a +4. Use o menor nível entre a Skill e o teto da técnica."],
      ["Funcionamento", "Declare a ampliação junto com o Jutsu e mantenha a posição durante todo o seu turno. Após um acerto pleno, vença POT contra CON para acrescentar até uma casa ao empurrão base, com limite de duas no total. Em empate ou derrota, aplique o efeito base da ficha."],
      ["Ondas Furiosas (Mizurappa)", "O jato empurra até uma casa na forma base, mesmo sem a Skill. Aceita Pressão até 3. Com a perk e vitória no confronto, pode empurrar até duas casas livres na direção do jato."],
      ["Limites", "Obstáculos interrompem o empurrão e não causam dano extra. O bônus vale apenas no confronto do empurrão adicional. Dano, acerto, colisões, alcance e custo seguem o Jutsu. Corte e perfuração exigem previsão expressa da técnica."]
    ], related: ["manipulacao-de-correntes", "dominio-suiton", "acervo-estilo-agua-ondas-furiosas"]
  },
  {
    id: "alteracao-de-viscosidade", name: "Alteração de Viscosidade", category: "Skill · Chakra Elemental · Suiton · Viscosidade", status: "Aprovada",
    summary: "Altera a fluidez de 1–5 UA pertencentes a uma técnica Suiton compatível.",
    facts: { "Estágios": "5", "UA alteradas": "1 / 2 / 3 / 4 / 5", "Cria substância": "Não" },
    sections: [
      ["Estágios", "Altere até uma, duas, três, quatro ou cinco UA da própria técnica. A ficha informa se a água pode ser engrossada, rarefeita ou alternada durante a sustentação."],
      ["Exemplo", "Uma barreira usa três UA e aceita viscosidade. No nível 2, apenas duas UA podem ser engrossadas; a terceira continua com as propriedades normais da técnica."],
      ["Interações", "Viscosidade pode preparar contenção, aderência ou amortecimento quando a ficha autorizar. Ela não concede essas consequências sem texto."],
      ["Limites", "Não cria óleo, veneno, ácido, cola material ou elemento novo; não aumenta massa nem volume."]
    ], related: ["criacao-de-agua", "liquido-pegajoso"]
  },
  {
    id: "liquido-pegajoso", name: "Líquido Pegajoso", category: "Skill · Chakra Elemental · Suiton · Viscosidade", status: "Aprovada",
    summary: "Transforma viscosidade autorizada em terreno de contenção com confronto e saída possível.",
    facts: { "Estágios": "5", "Casas máximas": "1 / 2 / 3 / 4 / 5", "Confronto": "POT ou CTR contra FOR ou AGI" },
    sections: [
      ["Aplicação", "Uma técnica compatível cobre até 1–5 casas conectadas, dentro da própria área e das UA alteradas. Entrar ou começar o turno na área abre confronto."],
      ["Efeito por estágio", "Nível 1: −1 casa de movimento em derrota. Nível 2: −2. Nível 3: metade do movimento, arredondada para baixo. Nível 4: margem 2 ou mais remove a ação de movimento daquele turno. Nível 5: margem 3 ou mais imobiliza até o alvo gastar ação principal e vencer novo confronto."],
      ["Exemplo", "No nível 4, POT +3 enfrenta AGI +1: margem 2. O alvo perde a ação de movimento, mas conserva ação principal e extra; pode atacar, usar Jutsu compatível ou tentar neutralizar a área."],
      ["Acúmulo", "Aplique apenas o pior efeito de Líquido Pegajoso. Ele não acumula consigo mesmo nem remove ações além das expressamente indicadas."],
      ["Limites", "Voar acima da área, sair antes da aplicação, destruir a superfície ou neutralizar a técnica pode evitar o efeito. Não prende automaticamente."]
    ], related: ["alteracao-de-viscosidade", "dominio-suiton"]
  },
  {
    id: "dominio-suiton", name: "Domínio Suiton", category: "Skill · Chakra Elemental · Suiton · Maestria", status: "Aprovada",
    summary: "Converge fonte, pressão e viscosidade entre os níveis 30 e 35 sem conceder Rank ou KKG automaticamente.",
    facts: { "Estágios": "5", "Níveis mínimos": "30 / 31 / 32 / 33 / 35", "Pré-requisitos": "Pressão Aquática 5 e Líquido Pegajoso 5" },
    sections: [
      ["Nível 1 · Autoridade", "Em colisão Suiton contra Suiton que envolva propriedade que você domina, receba +1 situacional uma vez. Não acumula com vantagem do ciclo elemental."],
      ["Nível 2 · Eficiência", "Uma técnica compatível pode substituir uma UA criada por uma UA adicional de fonte existente. O custo nunca fica abaixo do mínimo escrito na ficha."],
      ["Nível 3 · Convergência", "Combine pressão e viscosidade numa técnica que autorize ambas. Pague todos os custos aplicáveis e aumente em um a Complexidade de Molde exigida."],
      ["Nível 4 · Ambiente", "Durante uma ação, trate uma fonte ambiental válida como até cinco UA adicionais. Isso não concede controle permanente sobre rio, lago ou oceano."],
      ["Nível 5 · Assinatura", "Uma vez por cena, eleve em um o nível de pressão ou viscosidade de uma técnica compatível, até o máximo 5. Não eleva Rank, Complexidade ou outra propriedade."],
      ["Exemplo", "Um mestre usa técnica de Pressão 4. Uma vez na cena, a Assinatura permite tratá-la como Pressão 5. Se a ficha não possuir versão de Pressão 5, não há efeito para inventar."],
      ["Limites", "Não cria água ilimitada, não domina todo o ambiente e não concede Hyōton, Mokuton, Ranton ou Futton."]
    ], related: ["afinidade-suiton", "pressao-aquatica", "liquido-pegajoso"]
  }
];

Object.assign(skillArticleMetadata, {
  "afinidade-katon": { type: "Passiva elemental", activation: "Ao aprender ou executar Katon", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "centelha-interna": { type: "Passiva aplicada", activation: "Durante Jutsu Katon compatível", prerequisites: [{ id: "afinidade-katon", name: "Afinidade Katon", level: 1 }] },
  "fluxo-termico": { type: "Passiva aplicada", activation: "Durante Jutsu de calor compatível", prerequisites: [{ id: "centelha-interna", name: "Centelha Interna", level: 3 }] },
  "pressao-incandescente": { type: "Propriedade elemental", activation: "Durante Jutsu compatível", prerequisites: [{ id: "fluxo-termico", name: "Fluxo Térmico", level: 3 }] },
  "combustao-aprimorada": { type: "Propriedade elemental", activation: "Durante ignição compatível", prerequisites: [{ id: "centelha-interna", name: "Centelha Interna", level: 3 }] },
  "propagacao-ignea": { type: "Propriedade de campo", activation: "Durante Jutsu compatível", cost: "5 Chakra por casa adicional, salvo ficha", prerequisites: [{ id: "combustao-aprimorada", name: "Combustão Aprimorada", level: 3 }] },
  "dominio-katon": { type: "Maestria elemental", activation: "Integrada ao Katon compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "pressao-incandescente", name: "Pressão Incandescente", level: 5 }, { id: "propagacao-ignea", name: "Propagação Ígnea", level: 5 }] },
  "afinidade-fuuton": { type: "Passiva elemental", activation: "Ao aprender ou executar Fuuton", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "sensibilidade-aerea": { type: "Passiva aplicada", activation: "Ao ler ou moldar fluxo de ar", prerequisites: [{ id: "afinidade-fuuton", name: "Afinidade Fuuton", level: 2 }] },
  "lamina-de-vento": { type: "Propriedade elemental", activation: "Durante Jutsu cortante compatível", prerequisites: [{ id: "sensibilidade-aerea", name: "Sensibilidade Aérea", level: 3 }] },
  "corte-aprimorado": { type: "Passiva aplicada", activation: "Após acerto cortante compatível", prerequisites: [{ id: "lamina-de-vento", name: "Lâmina de Vento", level: 5 }] },
  "pressao-dos-ventos": { type: "Propriedade elemental", activation: "Durante Jutsu de empuxo compatível", prerequisites: [{ id: "sensibilidade-aerea", name: "Sensibilidade Aérea", level: 3 }] },
  "propagacao-aerea": { type: "Propriedade de campo", activation: "Durante Jutsu compatível", cost: "5 Chakra por casa adicional, salvo ficha", prerequisites: [{ id: "pressao-dos-ventos", name: "Pressão dos Ventos", level: 5 }] },
  "dominio-fuuton": { type: "Maestria elemental", activation: "Integrada ao Fuuton compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "corte-aprimorado", name: "Corte Aprimorado", level: 5 }, { id: "propagacao-aerea", name: "Propagação Aérea", level: 5 }] }
});

Object.assign(skillArticleMetadata, {
  "afinidade-raiton": { type: "Passiva elemental", activation: "Ao aprender ou executar Raiton", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "pulso-eletrico": { type: "Passiva aplicada", activation: "Durante Jutsu Raiton compatível", prerequisites: [{ id: "afinidade-raiton", name: "Afinidade Raiton", level: 1 }] },
  "conducao-nervosa": { type: "Propriedade elemental", activation: "Após acerto Raiton compatível", prerequisites: [{ id: "pulso-eletrico", name: "Pulso Elétrico", level: 3 }] },
  "penetracao-relampago": { type: "Passiva aplicada", activation: "Após acerto Raiton compatível", prerequisites: [{ id: "conducao-nervosa", name: "Condução Nervosa", level: 5 }] },
  "descarga-aprimorada": { type: "Propriedade elemental", activation: "Durante Jutsu Raiton compatível", prerequisites: [{ id: "pulso-eletrico", name: "Pulso Elétrico", level: 3 }] },
  "propagacao-eletrica": { type: "Propriedade de campo", activation: "Após acerto em meio condutor", cost: "5 Chakra por salto, salvo ficha", prerequisites: [{ id: "descarga-aprimorada", name: "Descarga Aprimorada", level: 5 }] },
  "dominio-raiton": { type: "Maestria elemental", activation: "Integrada ao Raiton compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "penetracao-relampago", name: "Penetração Relâmpago", level: 5 }, { id: "propagacao-eletrica", name: "Propagação Elétrica", level: 5 }] },
  "afinidade-doton": { type: "Passiva elemental", activation: "Ao aprender ou executar Doton", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "conexao-com-o-solo": { type: "Passiva aplicada", activation: "Durante Jutsu Doton compatível", prerequisites: [{ id: "afinidade-doton", name: "Afinidade Doton", level: 1 }] },
  "duro-como-pedra": { type: "Propriedade elemental", activation: "Durante criação Doton compatível", prerequisites: [{ id: "conexao-com-o-solo", name: "Conexão com o Solo", level: 3 }] },
  "criador-de-muralhas": { type: "Propriedade de construção", activation: "Durante Jutsu de construção compatível", prerequisites: [{ id: "duro-como-pedra", name: "Duro como Pedra", level: 5 }] },
  "enrijecer-e-aprimorar": { type: "Propriedade elemental", activation: "Durante Jutsu Doton compatível", prerequisites: [{ id: "conexao-com-o-solo", name: "Conexão com o Solo", level: 3 }] },
  "modelagem-mineral": { type: "Passiva aplicada", activation: "Durante Jutsu Doton sustentado", prerequisites: [{ id: "enrijecer-e-aprimorar", name: "Enrijecer e Aprimorar", level: 5 }] },
  "dominio-doton": { type: "Maestria elemental", activation: "Integrada ao Doton compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "criador-de-muralhas", name: "Criador de Muralhas", level: 5 }, { id: "modelagem-mineral", name: "Modelagem Mineral", level: 5 }] }
});

function elementalAffinityArticle({ id, name, element, keyExamples, foundation }) {
  return {
    id, name, category: `Skill · Chakra Elemental · ${element}`, status: "Aprovada",
    summary: `Autoriza o aprendizado progressivo de ${element} e concede a Chave ${element} no estágio 5.`,
    facts: { "Estágios": "5", [`Rank ${element} máximo`]: "E / D / C / B / A", "Rank S": `Exige estágio 5, Domínio ${element} 5 e requisitos gerais`, "Chave de KKG": "Estágio 5" },
    sections: [
      ["Estágios", `Nível 1 autoriza ${element} Rank E; nível 2, Rank D; nível 3, Rank C; nível 4, Rank B; nível 5, Rank A e a Chave ${element}. Rank S exige também Domínio ${element} 5, Mestre do Molde 5 e personagem nível 35.`],
      ["Dupla verificação", "O nível do personagem libera o Rank geral. A Afinidade precisa permitir o mesmo Rank para o elemento escolhido. Moldar Chakra reduz a quantidade de fillers."],
      ["Exemplo", `Afinidade ${element} 3 e Molde Intermediário permitem aprender ${element} Rank C dentro da Complexidade disponível, cumpridos os demais requisitos.`],
      ["Chave de Natureza", `${keyExamples} As Chaves apenas cumprem a parcela elemental: linhagem, acesso válido e ramo da KKG continuam obrigatórios.`],
      ["Limites", `Não ensina Jutsu, não concede KKG e não aumenta dano, alcance ou reserva de Chakra.`]
    ], related: [foundation, `dominio-${element.toLowerCase()}`]
  };
}

elementalSkillArticles.push(
  elementalAffinityArticle({ id: "afinidade-katon", name: "Afinidade Katon", element: "Katon", keyExamples: "Katon pode participar de elegibilidade como Katon + Doton para Yōton, Katon + Suiton para Futton ou Katon + Fuuton para Shakuton.", foundation: "centelha-interna" }),
  {
    id: "centelha-interna", name: "Centelha Interna", category: "Skill · Chakra Elemental · Katon · Fundamento", status: "Aprovada",
    summary: "Autoriza níveis de calor 1–5 em Jutsus Katon compatíveis sem produzir chama gratuitamente.",
    facts: { "Estágios": "5", "Nível de calor": "1 / 2 / 3 / 4 / 5", "Cria fogo sozinho": "Não" },
    sections: [
      ["Funcionamento", "O estágio limita o nível de calor usado por uma ficha Katon. Cada Jutsu define o que seus níveis fazem: aquecer, incendiar, sustentar chama ou interagir com combustível."],
      ["Exemplo", "Uma técnica informa que Calor 3 pode incendiar material facilmente inflamável após acertar. Centelha 2 só permite a versão de Calor 2 registrada; não inventa combustão."],
      ["Limites", "Não causa dano, não acende cenário e não protege do próprio fogo sem Jutsu compatível."]
    ], related: ["afinidade-katon", "fluxo-termico", "combustao-aprimorada"]
  },
  {
    id: "fluxo-termico", name: "Fluxo Térmico", category: "Skill · Chakra Elemental · Katon · Calor", status: "Aprovada",
    summary: "Move calor Katon por 1–5 casas conectadas pertencentes à mesma técnica.",
    facts: { "Estágios": "5", "Casas conectadas": "1 / 2 / 3 / 4 / 5", "Atributo sob disputa": "CTR" },
    sections: [
      ["Funcionamento", "Redirecione calor em até 1–5 casas conectadas dentro da área e alcance originais. A técnica precisa permitir condução térmica e manter linha pelo meio indicado."],
      ["Exemplo", "Fluxo 3 permite conduzir a faixa quente por três casas ao longo de uma parede metálica se o Jutsu aceitar superfície condutora; não amplia o alcance total."],
      ["Limites", "Não causa acertos adicionais, não atravessa isolamento incompatível e não muda a forma sem Manipulação Refinada."]
    ], related: ["centelha-interna", "pressao-incandescente"]
  },
  {
    id: "pressao-incandescente", name: "Pressão Incandescente", category: "Skill · Chakra Elemental · Katon · Pressão", status: "Aprovada",
    summary: "Autoriza pressão 1–5 para Katon que converte expansão térmica em impacto ou jato.",
    facts: { "Estágios": "5", "Pressão máxima": "1 / 2 / 3 / 4 / 5", "Dano genérico": "Nenhum" },
    sections: [
      ["Funcionamento", "O estágio limita a pressão disponível. A ficha traduz pressão em empurrão, alcance do jato ou impacto; não recebe todos simultaneamente."],
      ["Exemplo", "Um sopro informa que Pressão 4 empurra duas casas após POT contra FOR. Com esta Skill 3, use apenas a versão até Pressão 3."],
      ["Limites", "Não soma dano, não explode automaticamente e não ignora cobertura."]
    ], related: ["fluxo-termico", "dominio-katon"]
  },
  {
    id: "combustao-aprimorada", name: "Combustão Aprimorada", category: "Skill · Chakra Elemental · Katon · Combustão", status: "Aprovada",
    summary: "Autoriza níveis de combustão 1–5 para fichas que definam combustível, duração e formas de apagar.",
    facts: { "Estágios": "5", "Combustão máxima": "1 / 2 / 3 / 4 / 5", "Queimadura automática": "Não" },
    sections: [
      ["Funcionamento", "O estágio limita a combustão que o Jutsu pode aplicar. A ficha informa se exige combustível, quanto tempo permanece e quando a queimadura é aplicada."],
      ["Exemplo", "Uma técnica de Combustão 2 mantém uma casa em chamas por um turno. Comprar nível 5 não prolonga essa técnica se a ficha não possuir versões superiores."],
      ["Limites", "Não incendeia alvo apenas por contato visual e não acumula queimadura consigo mesma; aplique a maior fonte compatível."]
    ], related: ["centelha-interna", "propagacao-ignea"]
  },
  {
    id: "propagacao-ignea", name: "Propagação Ígnea", category: "Skill · Chakra Elemental · Katon · Campo", status: "Aprovada",
    summary: "Espalha chama autorizada por 1–5 casas adjacentes, pagando custo e respeitando combustível.",
    facts: { "Estágios": "5", "Casas adicionais": "1 / 2 / 3 / 4 / 5", "Custo-base": "5 Chakra por casa adicional" },
    sections: [
      ["Funcionamento", "Uma técnica compatível pode ocupar até 1–5 casas adicionais conectadas. Declare todas antes da resolução e pague 5 Chakra por casa, salvo custo próprio."],
      ["Exemplo", "Propagação 3 amplia uma chama por três casas com combustível válido e paga 15 Chakra. Cada alvo é atingido no máximo uma vez pela expansão."],
      ["Limites", "Não duplica Jutsu, dano ou efeitos; chuva, ausência de combustível, barreira e Suiton podem impedir casas específicas."]
    ], related: ["combustao-aprimorada", "dominio-katon"]
  },
  {
    id: "dominio-katon", name: "Domínio Katon", category: "Skill · Chakra Elemental · Katon · Maestria", status: "Aprovada",
    summary: "Converge pressão e combustão entre os níveis 30 e 35.",
    facts: { "Estágios": "5", "Níveis mínimos": "30 / 31 / 32 / 33 / 35", "Pré-requisitos": "Pressão Incandescente 5 e Propagação Ígnea 5" },
    sections: [
      ["Nível 1 · Autoridade", "+1 situacional em colisão Katon contra Katon envolvendo propriedade dominada, uma vez."],
      ["Nível 2 · Eficiência", "Uma técnica compatível pode usar uma casa de combustível ambiental no lugar de uma casa criada; respeite custo mínimo."],
      ["Nível 3 · Convergência", "Combine pressão e combustão quando a ficha aceitar ambas, pagando custos e +1 Complexidade."],
      ["Nível 4 · Ambiente", "Durante uma ação, trate até cinco casas com combustível válido como suporte; não incendeia o mapa automaticamente."],
      ["Nível 5 · Assinatura", "Uma vez por cena, eleve pressão ou combustão em um, máximo 5, se a ficha tiver essa versão."],
      ["Exemplo", "Uma técnica de Combustão 4 pode usar Assinatura como Combustão 5 uma vez; sem versão 5 escrita, nada é inventado."],
      ["Limites", "Não concede Rank, KKG, imunidade a fogo ou explosão automática."]
    ], related: ["afinidade-katon", "pressao-incandescente", "propagacao-ignea"]
  },
  elementalAffinityArticle({ id: "afinidade-fuuton", name: "Afinidade Fuuton", element: "Fuuton", keyExamples: "Fuuton pode participar de elegibilidade como Fuuton + Suiton para Hyōton, Fuuton + Katon para Shakuton ou combinações autorizadas pelo ramo específico.", foundation: "sensibilidade-aerea" }),
  {
    id: "sensibilidade-aerea", name: "Sensibilidade Aérea", category: "Skill · Chakra Elemental · Fuuton · Fundamento", status: "Aprovada",
    summary: "Lê e estabiliza fluxos de ar em 1–5 casas conectadas sem conceder percepção universal.",
    facts: { "Estágios": "5", "Casas lidas": "1 / 2 / 3 / 4 / 5", "Uso": "Fuuton próprio e ambiente imediato" },
    sections: [
      ["Funcionamento", "Leia direção e perturbação do ar em até 1–5 casas conectadas e visíveis ou alcançadas pelo próprio Fuuton. Use CTR quando houver turbulência hostil."],
      ["Exemplo", "No nível 3, identifique a corrente predominante em três casas para escolher a direção de uma técnica compatível; não detecta inimigo imóvel atrás de parede."],
      ["Limites", "Não substitui PER, sensor ou visão e não controla o ar sem Jutsu."]
    ], related: ["afinidade-fuuton", "lamina-de-vento", "pressao-dos-ventos"]
  },
  {
    id: "lamina-de-vento", name: "Lâmina de Vento", category: "Skill · Chakra Elemental · Fuuton · Corte", status: "Aprovada",
    summary: "Autoriza corte de vento 1–5 em Jutsus compatíveis.",
    facts: { "Estágios": "5", "Corte máximo": "1 / 2 / 3 / 4 / 5", "Dano genérico": "Nenhum" },
    sections: [
      ["Funcionamento", "O estágio limita a propriedade Corte. A ficha define dano, forma, alcance e materiais afetáveis; Corte não soma nível ao dano."],
      ["Exemplo", "Um arco de vento exige Corte 3 para afetar corda reforçada. Lâmina 2 executa a versão ofensiva normal, mas não recebe essa propriedade."],
      ["Limites", "Não ignora armadura ou corta qualquer material automaticamente."]
    ], related: ["sensibilidade-aerea", "corte-aprimorado"]
  },
  {
    id: "corte-aprimorado", name: "Corte Aprimorado", category: "Skill · Chakra Elemental · Fuuton · Corte", status: "Aprovada",
    summary: "Ignora 1–5 pontos de mitigação plana compatível em um corte Fuuton bem-sucedido.",
    facts: { "Estágios": "5", "Mitigação ignorada": "1 / 2 / 3 / 4 / 5", "Percentuais": "Não reduz" },
    sections: [
      ["Funcionamento", "Após acertar Jutsu cortante compatível, ignore até 1–5 pontos de mitigação física plana. O excedente nunca vira dano."],
      ["Exemplo", "Dano 18 enfrenta mitigação plana 6. Corte Aprimorado 4 ignora quatro; apenas dois mitigam, resultando em 16 antes de outras reduções."],
      ["Limites", "Não reduz porcentagens, imunidade, intangibilidade ou barreira sem vulnerabilidade a corte."]
    ], related: ["lamina-de-vento", "dominio-fuuton"]
  },
  {
    id: "pressao-dos-ventos", name: "Pressão dos Ventos", category: "Skill · Chakra Elemental · Fuuton · Empuxo", status: "Aprovada",
    summary: "Autoriza empuxo 1–5 em Jutsus que definam deslocamento e confronto.",
    facts: { "Estágios": "5", "Empuxo máximo": "1 / 2 / 3 / 4 / 5", "Confronto comum": "POT contra FOR" },
    sections: [
      ["Funcionamento", "A ficha traduz o nível de Empuxo em casas ou massa deslocável. O estágio apenas autoriza essa versão."],
      ["Exemplo", "Um Jutsu informa Empuxo 3: desloca duas casas em vitória de POT contra FOR. Pressão 2 não usa essa versão 3."],
      ["Limites", "Não empurra sem acerto ou confronto e não causa dano de colisão sem regra da técnica ou cenário."]
    ], related: ["sensibilidade-aerea", "propagacao-aerea"]
  },
  {
    id: "propagacao-aerea", name: "Propagação Aérea", category: "Skill · Chakra Elemental · Fuuton · Campo", status: "Aprovada",
    summary: "Expande ou redireciona Fuuton por 1–5 casas conectadas sem duplicar a técnica.",
    facts: { "Estágios": "5", "Casas adicionais": "1 / 2 / 3 / 4 / 5", "Custo-base": "5 Chakra por casa adicional" },
    sections: [
      ["Funcionamento", "Adicione até 1–5 casas conectadas dentro do alcance permitido, pagando o custo. Redistribua a área original; não crie uma segunda instância."],
      ["Exemplo", "Uma rajada de três casas recebe Propagação 2 e ocupa mais duas por 10 Chakra. Um alvo em sobreposição continua atingido apenas uma vez."],
      ["Limites", "Não duplica dano, não faz curva atrás de cobertura total e não concede alcance infinito."]
    ], related: ["pressao-dos-ventos", "dominio-fuuton"]
  },
  {
    id: "dominio-fuuton", name: "Domínio Fuuton", category: "Skill · Chakra Elemental · Fuuton · Maestria", status: "Aprovada",
    summary: "Converge corte e empuxo entre os níveis 30 e 35.",
    facts: { "Estágios": "5", "Níveis mínimos": "30 / 31 / 32 / 33 / 35", "Pré-requisitos": "Corte Aprimorado 5 e Propagação Aérea 5" },
    sections: [
      ["Nível 1 · Autoridade", "+1 situacional em colisão Fuuton contra Fuuton pertinente."],
      ["Nível 2 · Eficiência", "Use uma corrente ambiental favorável para substituir uma casa de propagação paga, respeitando mínimo."],
      ["Nível 3 · Convergência", "Combine corte e empuxo em ficha compatível, pagando custos e +1 Complexidade."],
      ["Nível 4 · Ambiente", "Use até cinco casas de corrente existente numa ação; não controla toda a atmosfera."],
      ["Nível 5 · Assinatura", "Uma vez por cena, eleve Corte ou Empuxo em um, máximo 5, se houver versão escrita."],
      ["Exemplo", "Empuxo 4 torna-se 5 uma vez; o deslocamento é o definido pela versão 5 do Jutsu."],
      ["Limites", "Não concede voo, ação extra, Rank ou KKG."]
    ], related: ["afinidade-fuuton", "corte-aprimorado", "propagacao-aerea"]
  }
);

elementalSkillArticles.push({
  id: "kekkei-genkai-em-manutencao", name: "Kekkei Genkai Elementais", category: "Skill · Kekkei Genkai", status: "Em manutenção",
  summary: "Os requisitos universais e as Chaves de Natureza estão definidos, mas os ramos individuais ainda não estão liberados para compra.",
  facts: { "Estado": "Em manutenção", "Estrutura prevista": "25 Perks por KKG", "Conclusão especializada": "Aproximadamente nível 37", "Compra": "Bloqueada até revisão individual" },
  sections: [
    ["O que já está válido", "Afinidade elemental 5 concede uma Chave de Natureza. Duas Chaves compatíveis, acesso de linhagem/clã/evento, Molde suficiente e requisitos particulares tornam o personagem elegível para iniciar uma KKG."],
    ["O que permanece bloqueado", "Futton, Jiton, Yōton e os demais ramos ainda precisam de cinco estágios, custos, confrontos, exemplos, progressão de Rank e migração dos requisitos antigos. Enquanto estiverem em manutenção, as Chaves não autorizam compras ou Jutsus KKG."],
    ["Progressão planejada", "Rank E: nível 10 e Fundamento 1. Rank D: nível 12 e Fundamento 2. Rank C: nível 15 e Fundamento 3. Rank B: nível 20 e Fundamento 4. Rank A: nível 25 e Fundamento 5. Rank S: nível 35, Mestre do Molde 5 e Domínio da KKG 5."],
    ["Exemplo", "Um personagem com Chave Suiton e Chave Fuuton pode ser elegível para Hyōton se possuir origem válida. Enquanto Hyōton estiver em manutenção, ele não pode comprar o ramo nem aprender seus Jutsus apenas por possuir as Chaves."],
    ["Segurança da liberação", "Acesso à KKG deve ser validado no servidor ou nas regras do banco. Alterar a interface ou o console do navegador não pode conceder linhagem, pontos ou Rank."]
  ], related: ["afinidade-suiton", "afinidade-fuuton", "afinidade-katon", "afinidade-raiton", "afinidade-doton"]
});

elementalSkillArticles.push({
  id: "youton_dissolucao", name: "Youton / Dissolução", category: "Skill · Kekkei Genkai · Dissolução", status: "Em revisão",
  summary: "Ramo de dissolução elemental com cinco estágios exibidos na Árvore de Habilidades. As regras de compra e os efeitos de combate ainda precisam de revisão da staff.",
  facts: { "Estágios na árvore": "5", "Compra": "Bloqueada enquanto os requisitos não estiverem cadastrados e validados", "Efeitos e custos": "Em revisão" },
  sections: [
    ["O que é", "Youton / Dissolução representa a mudança de natureza ligada a efeitos corrosivos. O ramo precisa definir, em cada estágio, que técnicas pode sustentar e como esses efeitos são resolvidos na mesa."],
    ["Como usar na mesa", "Consulte a ficha do Jutsu para alcance, custo, dano, duração e reação do alvo. O estágio do carrossel não concede dano, corrosão ou acesso a Jutsus por si só enquanto a revisão estiver pendente."],
    ["Revisão pendente", "A staff precisa confirmar origem, requisitos, progressão dos cinco estágios e interação com Jutsus antes de liberar a compra. Use o pedido de prioridade ao lado do título para levar este ramo à fila da staff."]
  ], related: ["kekkei-genkai-em-manutencao"]
});

elementalSkillArticles.push(
  elementalAffinityArticle({ id: "afinidade-raiton", name: "Afinidade Raiton", element: "Raiton", keyExamples: "Raiton pode participar de elegibilidade como Raiton + Suiton para Ranton, Raiton + Doton para Bakuton ou combinações autorizadas pelo ramo específico.", foundation: "pulso-eletrico" }),
  {
    id: "pulso-eletrico", name: "Pulso Elétrico", category: "Skill · Chakra Elemental · Raiton · Fundamento", status: "Aprovada",
    summary: "Autoriza Carga Raiton 1–5 em técnicas compatíveis sem conceder paralisia gratuita.",
    facts: { "Estágios": "5", "Nível de carga": "1 / 2 / 3 / 4 / 5", "Ação adicional": "Não" },
    sections: [
      ["Funcionamento", "O estágio limita a Carga usada por um Jutsu. A ficha traduz Carga em condução, interferência ou potência; a Skill não acrescenta números sozinha."],
      ["Exemplo", "Uma técnica exige Carga 3 para conduzir por metal. Pulso 2 executa sua versão comum, mas não ativa a condução indicada."],
      ["Limites", "Não aumenta velocidade de turno, não concede crítico e não paralisa sem propriedade escrita."]
    ], related: ["afinidade-raiton", "conducao-nervosa", "descarga-aprimorada"]
  },
  {
    id: "conducao-nervosa", name: "Condução Nervosa", category: "Skill · Chakra Elemental · Raiton · Interferência", status: "Aprovada",
    summary: "Aplica interferência nervosa graduada após acerto Raiton e confronto resistido.",
    facts: { "Estágios": "5", "Confronto": "POT ou CTR contra CON ou ESP", "Acúmulo": "Não" },
    sections: [
      ["Efeito por estágio", "Nível 1: −1 casa de movimento em derrota. Nível 2: −2. Nível 3: −1 no próximo confronto de coordenação fina. Nível 4: margem 2+ remove ação extra. Nível 5: margem 3+ remove ação de movimento. Dura até o fim do próximo turno do alvo."],
      ["Exemplo", "POT +4 enfrenta CON +2 no nível 4: margem 2. O alvo perde a ação extra, mas conserva principal e movimento; o dano do Jutsu é resolvido separadamente."],
      ["Limites", "Aplique somente o pior efeito, sem acumular. Não causa inconsciência, ação principal perdida ou paralisia total."]
    ], related: ["pulso-eletrico", "penetracao-relampago"]
  },
  {
    id: "penetracao-relampago", name: "Penetração Relâmpago", category: "Skill · Chakra Elemental · Raiton · Penetração", status: "Aprovada",
    summary: "Ignora 1–5 pontos de mitigação plana compatível quando o Raiton encontra meio condutor ou abertura válida.",
    facts: { "Estágios": "5", "Mitigação ignorada": "1 / 2 / 3 / 4 / 5", "Percentuais": "Não reduz" },
    sections: [
      ["Funcionamento", "Depois de acertar técnica compatível, ignore até 1–5 pontos de mitigação plana. Armadura condutora pode permitir; isolamento adequado pode impedir, conforme ficha."],
      ["Exemplo", "Dano 20 contra mitigação plana 7. Penetração 4 ignora quatro; restam três e o dano fica 17 antes de outras reduções."],
      ["Limites", "Não reduz porcentagem, imunidade elemental ou barreira isolante e o excedente não vira dano."]
    ], related: ["conducao-nervosa", "dominio-raiton"]
  },
  {
    id: "descarga-aprimorada", name: "Descarga Aprimorada", category: "Skill · Chakra Elemental · Raiton · Descarga", status: "Aprovada",
    summary: "Autoriza Descarga 1–5 em Jutsus que definam área, condução e intervalo.",
    facts: { "Estágios": "5", "Descarga máxima": "1 / 2 / 3 / 4 / 5", "Crítico automático": "Não" },
    sections: [
      ["Funcionamento", "O estágio limita a Descarga da ficha. Cada técnica define se ela aumenta alcance pelo condutor, área, interferência ou outra propriedade."],
      ["Exemplo", "Uma técnica informa Descarga 3 para eletrificar duas casas de água por um turno. Descarga 2 não utiliza essa versão 3."],
      ["Limites", "Não multiplica dano, não cria crítico e não eletrifica cenário indefinidamente."]
    ], related: ["pulso-eletrico", "propagacao-eletrica"]
  },
  {
    id: "propagacao-eletrica", name: "Propagação Elétrica", category: "Skill · Chakra Elemental · Raiton · Campo", status: "Aprovada",
    summary: "Conduz uma descarga por até 1–5 alvos ou casas adicionais ligados por meio condutor.",
    facts: { "Estágios": "5", "Saltos adicionais": "1 / 2 / 3 / 4 / 5", "Custo-base": "5 Chakra por salto" },
    sections: [
      ["Funcionamento", "Após atingir o primeiro ponto, faça até 1–5 saltos por metal, água ou meio aceito pela ficha. Declare a cadeia e pague 5 Chakra por salto, salvo custo próprio."],
      ["Dano em cadeia", "O primeiro acerto causa efeito integral. Cada alvo adicional recebe 50% do dano final, arredondando para baixo, e resolve sua defesa. Um alvo só entra uma vez na cadeia."],
      ["Exemplo", "Raiton de 20 salta para dois alvos por 10 Chakra: primeiro recebe 20; cada adicional que falhar recebe 10."],
      ["Limites", "Sem condutor contínuo não há salto. Não distingue aliado e não repete interferência nervosa várias vezes no mesmo alvo."]
    ], related: ["descarga-aprimorada", "dominio-raiton"]
  },
  {
    id: "dominio-raiton", name: "Domínio Raiton", category: "Skill · Chakra Elemental · Raiton · Maestria", status: "Aprovada",
    summary: "Converge interferência e propagação entre os níveis 30 e 35.",
    facts: { "Estágios": "5", "Níveis mínimos": "30 / 31 / 32 / 33 / 35", "Pré-requisitos": "Penetração Relâmpago 5 e Propagação Elétrica 5" },
    sections: [
      ["Nível 1 · Autoridade", "+1 situacional em colisão Raiton contra Raiton pertinente."],
      ["Nível 2 · Eficiência", "Use um trecho condutor ambiental para substituir um salto pago, respeitando o mínimo."],
      ["Nível 3 · Convergência", "Combine interferência e propagação em ficha compatível, com custos e +1 Complexidade."],
      ["Nível 4 · Ambiente", "Use até cinco casas conectadas de condutor numa ação; não eletrifica todo lago ou estrutura."],
      ["Nível 5 · Assinatura", "Uma vez por cena, eleve Carga ou Descarga em um, máximo 5, se houver versão."],
      ["Exemplo", "Descarga 4 torna-se 5 uma vez e usa exatamente a área prevista pela versão 5."],
      ["Limites", "Não concede ação adicional, paralisia absoluta, Rank ou KKG."]
    ], related: ["afinidade-raiton", "penetracao-relampago", "propagacao-eletrica"]
  },
  elementalAffinityArticle({ id: "afinidade-doton", name: "Afinidade Doton", element: "Doton", keyExamples: "Doton pode participar de elegibilidade como Doton + Suiton para Mokuton, Doton + Katon para Yōton ou Doton + Raiton para Bakuton.", foundation: "conexao-com-o-solo" }),
  {
    id: "conexao-com-o-solo", name: "Conexão com o Solo", category: "Skill · Chakra Elemental · Doton · Fundamento", status: "Aprovada",
    summary: "Autoriza 1–5 Unidades Minerais em técnicas Doton compatíveis.",
    facts: { "Estágios": "5", "UM máximas": "1 / 2 / 3 / 4 / 5", "Cria terreno sozinho": "Não" },
    sections: [
      ["Unidade Mineral", "UM mede massa funcional para uma aplicação Doton. Cada Jutsu informa fonte, consumo, área e permanência; UM não possui peso universal fora da técnica."],
      ["Estágios", "A técnica pode mobilizar até 1–5 UM de solo ou material compatível dentro do alcance. Material raro ou processado exige permissão da ficha."],
      ["Exemplo", "Uma muralha exige três UM. Conexão 2 não sustenta essa versão, mesmo sobre terreno abundante, salvo regra ambiental expressa."],
      ["Limites", "Não controla prédio inteiro, metal refinado ou corpo mineral vivo sem técnica específica."]
    ], related: ["afinidade-doton", "duro-como-pedra", "enrijecer-e-aprimorar"]
  },
  {
    id: "duro-como-pedra", name: "Duro como Pedra", category: "Skill · Chakra Elemental · Doton · Resistência", status: "Aprovada",
    summary: "Autoriza Resistência Mineral 1–5 para construções Doton compatíveis.",
    facts: { "Estágios": "5", "Resistência máxima": "1 / 2 / 3 / 4 / 5", "Mitigação genérica": "Não" },
    sections: [
      ["Funcionamento", "O estágio limita a Resistência que uma ficha de construção pode usar. A ficha traduz o nível em HP, mitigação ou dificuldade de ruptura, sem somar todos automaticamente."],
      ["Exemplo", "Uma parede registra Resistência 3 com 30 HP. Duro como Pedra 2 só autoriza a versão 2 indicada na ficha, não 30 HP por conta própria."],
      ["Limites", "Não protege o corpo do usuário nem transforma qualquer terra em material indestrutível."]
    ], related: ["conexao-com-o-solo", "criador-de-muralhas"]
  },
  {
    id: "criador-de-muralhas", name: "Criador de Muralhas", category: "Skill · Chakra Elemental · Doton · Construção", status: "Aprovada",
    summary: "Autoriza construções lineares de 1–5 casas em Jutsus Doton compatíveis.",
    facts: { "Estágios": "5", "Casas de construção": "1 / 2 / 3 / 4 / 5", "Rank gratuito": "Nenhum" },
    sections: [
      ["Funcionamento", "Uma técnica compatível constrói até 1–5 casas conectadas, consumindo UM e Chakra conforme a ficha. Altura, espessura, HP e duração permanecem na técnica."],
      ["Exemplo", "No nível 3, uma técnica pode erguer três segmentos conectados se possuir três UM e custo suficiente. Não pode erguer cinco por estar em Rank alto."],
      ["Limites", "Não concede Rank A, permanência ou edifício completo. Fundação inadequada pode reduzir ou impedir segmentos."]
    ], related: ["duro-como-pedra", "dominio-doton"]
  },
  {
    id: "enrijecer-e-aprimorar", name: "Enrijecer e Aprimorar", category: "Skill · Chakra Elemental · Doton · Densidade", status: "Aprovada",
    summary: "Autoriza Densidade 1–5 para endurecer ou aumentar massa dentro de uma técnica Doton.",
    facts: { "Estágios": "5", "Densidade máxima": "1 / 2 / 3 / 4 / 5", "Dano genérico": "Nenhum" },
    sections: [
      ["Funcionamento", "O estágio limita a Densidade. A ficha informa se ela altera peso, estabilidade, impacto ou resistência; a Skill não concede todas essas propriedades."],
      ["Exemplo", "Um projétil de pedra usa Densidade 3 para resistir a desvio. Com nível 2, essa propriedade não está disponível naquela intensidade."],
      ["Limites", "Não aumenta atributo, carga do inventário ou peso de criatura sem Jutsu específico."]
    ], related: ["conexao-com-o-solo", "modelagem-mineral"]
  },
  {
    id: "modelagem-mineral", name: "Modelagem Mineral", category: "Skill · Chakra Elemental · Doton · Modelagem", status: "Aprovada",
    summary: "Reorganiza 1–5 casas conectadas de uma criação Doton própria sem criar massa adicional.",
    facts: { "Estágios": "5", "Casas remodeladas": "1 / 2 / 3 / 4 / 5", "Massa adicional": "Nenhuma" },
    sections: [
      ["Funcionamento", "Durante sustentação compatível, redistribua material entre 1–5 casas conectadas. O volume total, alcance e resistência máxima não aumentam."],
      ["Exemplo", "Uma muralha de três casas pode virar cobertura em L usando as mesmas três casas e UM, se a ficha permitir remodelagem."],
      ["Limites", "Não repara HP automaticamente, não aprisiona alvo sem confronto e não move material para fora do alcance."]
    ], related: ["enrijecer-e-aprimorar", "dominio-doton"]
  },
  {
    id: "dominio-doton", name: "Domínio Doton", category: "Skill · Chakra Elemental · Doton · Maestria", status: "Aprovada",
    summary: "Converge construção e modelagem entre os níveis 30 e 35.",
    facts: { "Estágios": "5", "Níveis mínimos": "30 / 31 / 32 / 33 / 35", "Pré-requisitos": "Criador de Muralhas 5 e Modelagem Mineral 5" },
    sections: [
      ["Nível 1 · Autoridade", "+1 situacional em colisão Doton contra Doton pertinente."],
      ["Nível 2 · Eficiência", "Use uma UM ambiental adicional no lugar de uma criada, respeitando custo mínimo."],
      ["Nível 3 · Convergência", "Combine Resistência e Densidade em ficha compatível, pagando custos e +1 Complexidade."],
      ["Nível 4 · Ambiente", "Use até cinco UM adicionais de terreno válido numa ação; não controla montanha ou cidade."],
      ["Nível 5 · Assinatura", "Uma vez por cena, eleve Resistência ou Densidade em um, máximo 5, se houver versão."],
      ["Exemplo", "Uma parede de Resistência 4 usa Assinatura como 5 uma vez e recebe somente os valores escritos para essa versão."],
      ["Limites", "Não concede absorção de Chakra, Rank, KKG ou construção permanente universal."]
    ], related: ["afinidade-doton", "criador-de-muralhas", "modelagem-mineral"]
  }
);

const elementalDomains = [
  ["katon", "Katon", "pressao-incandescente", "Pressão Incandescente", "propagacao-ignea", "Propagação Ígnea"],
  ["fuuton", "Fuuton", "corte-aprimorado", "Corte Aprimorado", "propagacao-aerea", "Propagação Aérea"],
  ["raiton", "Raiton", "penetracao-relampago", "Penetração Relâmpago", "propagacao-eletrica", "Propagação Elétrica"],
  ["doton", "Doton", "criador-de-muralhas", "Criador de Muralhas", "modelagem-mineral", "Modelagem Mineral"],
  ["suiton", "Suiton", "pressao-aquatica", "Pressão Aquática", "liquido-pegajoso", "Líquido Pegajoso"]
];
skillArticleMetadata["lamina-aquatica"] = {
  type: "Propriedade elemental", activation: "Na ação de um Jutsu Suiton cortante compatível",
  cost: "Conforme a ficha do Jutsu",
  prerequisites: [{ id: "afinidade-suiton", name: "Afinidade Suiton", level: 2 }, { id: "criacao-de-agua", name: "Criação de Água", level: 1 }]
};
for (const [element, name, first, firstName, second, secondName] of elementalDomains) {
  const id = "dominio-" + element;
  skillArticleMetadata[id].prerequisites = [
    { name: "Nível de personagem", level: 25, plain: true },
    { id: "afinidade-" + element, name: "Afinidade " + name, level: 5 },
    { id: first, name: firstName, level: 2 }, { id: second, name: secondName, level: 2 }
  ];
  elementalSkillArticles.find(article => article.id === id).sections.unshift([
    "Compra por estágio", "O estágio 1 exige nível 25, Afinidade 5 e as duas especializações no estágio 2. Para comprar os estágios 2, 3, 4 e 5, tenha as duas especializações nos estágios 3, 4, 5 e 5, respectivamente. Cada estágio custa 1 Perk."
  ]);
}
