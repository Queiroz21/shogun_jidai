const elementalSkillCatalogLoaded = true;

Object.assign(skillArticleMetadata, {
  "afinidade-suiton": { type: "Passiva elemental", activation: "Ao aprender ou executar Suiton", prerequisites: [{ id: "moldar-chakra-basico", name: "Moldar Chakra Básico", level: 1 }] },
  "criacao-de-agua": { type: "Passiva aplicada", activation: "Durante Jutsu Suiton que permita criar fonte", cost: "Recomendação-base de 10 Chakra por UA", prerequisites: [{ id: "afinidade-suiton", name: "Afinidade Suiton", level: 2 }] },
  "manipulacao-de-correntes": { type: "Passiva aplicada", activation: "Durante Jutsu de fluxo compatível", prerequisites: [{ id: "criacao-de-agua", name: "Criação de Água", level: 3 }] },
  "pressao-aquatica": { type: "Propriedade elemental", activation: "Durante Jutsu compatível", prerequisites: [{ id: "manipulacao-de-correntes", name: "Manipulação de Correntes", level: 5 }] },
  "alteracao-de-viscosidade": { type: "Passiva aplicada", activation: "Durante Jutsu Suiton compatível", prerequisites: [{ id: "criacao-de-agua", name: "Criação de Água", level: 3 }] },
  "liquido-pegajoso": { type: "Propriedade de campo", activation: "Durante Jutsu compatível", duration: "Conforme a ficha do Jutsu", prerequisites: [{ id: "alteracao-de-viscosidade", name: "Alteração de Viscosidade", level: 5 }] },
  "dominio-suiton": { type: "Maestria elemental", activation: "Integrada ao Suiton compatível", cooldown: "Assinatura: uma vez por cena", prerequisites: [{ id: "pressao-aquatica", name: "Pressão Aquática", level: 5 }, { id: "liquido-pegajoso", name: "Líquido Pegajoso", level: 5 }] }
});

const elementalSkillArticles = [
  {
    id: "afinidade-suiton", name: "Afinidade Suiton", category: "Skill · Chakra Elemental · Suiton", status: "Aprovada",
    summary: "Autoriza o aprendizado progressivo de Suiton e concede a Chave Suiton no estágio 5.",
    facts: { "Estágios": "5", "Rank Suiton máximo": "E / D / C / B / A", "Rank S": "Exige estágio 5, Domínio Suiton 5 e requisitos gerais", "Chave de KKG": "Estágio 5" },
    sections: [
      ["Estágios", "Nível 1 autoriza Suiton Rank E; nível 2, Rank D; nível 3, Rank C; nível 4, Rank B; nível 5, Rank A e a Chave Suiton. Rank S exige também Domínio Suiton 5, Mestre do Molde 5 e personagem nível 35."],
      ["Dupla verificação", "O personagem precisa cumprir simultaneamente o Rank geral de Molde e o Rank da Afinidade. Afinidade Suiton 4 não libera Rank B se Moldar Chakra Avançado ainda estiver bloqueado."],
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
    summary: "Autoriza níveis de pressão 1–5 em Jutsus que convertam fluxo em impacto, empurrão, perfuração ou corte.",
    facts: { "Estágios": "5", "Nível de pressão máximo": "1 / 2 / 3 / 4 / 5", "Dano genérico": "Nenhum" },
    sections: [
      ["Funcionamento", "O estágio limita o nível de pressão que uma ficha pode usar. A ficha escolhe quais propriedades aceita e traduz cada nível em deslocamento, impacto, perfuração ou corte. Uma técnica não recebe todas as propriedades por padrão."],
      ["Exemplo", "Um jato informa: Pressão 3 permite empurrar até duas casas após confronto. Com Pressão Aquática 2, o usuário só pode usar a versão de pressão 2 descrita na própria ficha."],
      ["Colisões", "Use POT em colisões energéticas e TEC contra defesa quando for ataque direcionado. Pressão não substitui o atributo de resolução."],
      ["Limites", "Não soma seu nível ao dano, não rompe defesa automaticamente e não transforma água parada em ataque sem Jutsu."]
    ], related: ["manipulacao-de-correntes", "dominio-suiton"]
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
