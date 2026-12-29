const jutsuDrafts = {
  "acervo-modo-dos-oito-portoes-internos": {
    japanese: "Hachimon Tonkō",
    status: "Aprovada",
    summary: "Abre os limites do corpo, um portão por vez: mais FOR, AGI e PER em troca de Vigor, HP e, no 8º, da própria vida.",
    uses: ["Suporte"],
    facts: { "Custo e dano no RPG": "Por portão, veja abaixo", "Requisitos": "Nível 8 e CON 15 para o 1º portão" },
    related: ["reforco-muscular", "resistencia-corporal", "resistencia-de-aco", "acervo-lotus-frontal", "acervo-lotus-oculta", "acervo-pavao-do-amanhecer", "acervo-tigre-diurno", "acervo-elefante-do-anoitecer", "acervo-guy-noturno"],
    sections: [
      ["Abrir, subir e encerrar", "Use a ação de movimento e suba um portão por turno, pagando só a diferença de Chakra. Vigor e HP são porcentagens do máximo da ficha, cobradas no fim do seu turno. Até o 7º você encerra quando quiser; se o Vigor acabar ou você perder a consciência, a técnica cai e a penalidade entra na hora."],
      ["1º portão · Abertura (Kaimon)", "Requer nível 8, CON 15, Reforço Muscular 3 e Resistência Corporal 2. Abrir: 10 de Chakra no total. Por turno: 3% do Vigor. FOR e AGI +20%, PER +10%. Libera Lótus Frontal. Depois: cansaço."],
      ["2º portão · Cura (Kyūmon)", "Requer nível 10, CON 20, Estamina Olímpica 3. Abrir: 15 de Chakra no total. Por turno: 5% do Vigor. FOR e AGI +40%, PER +15%. Depois: cansaço."],
      ["3º portão · Vida (Seimon)", "Requer nível 15, CON 25, Resistência de Aço 2. Abrir: 20 de Chakra no total. Por turno: 7% do Vigor e 3% do HP. FOR e AGI +60%, PER +25%, dano de taijutsu +10%. Libera Lótus Oculta. Depois: −1 por 1 dia nos modificadores de FOR, AGI e CON."],
      ["4º portão · Dor (Shōmon)", "Requer nível 20, CON 30, Levantamento de Peso 4 e Resistência Corporal 5. Abrir: 30 de Chakra no total. Por turno: 9% do Vigor e 5% do HP. FOR e AGI +90%, PER +35%, dano de taijutsu +20%. Depois: −1 por 3 dias nos modificadores de FOR, AGI e CON."],
      ["5º portão · Limite (Tomon)", "Requer nível 25, CON 35, Resistência de Aço 4. Abrir: 40 de Chakra no total. Por turno: 12% do Vigor e 8% do HP. FOR e AGI +130%, PER +45%, dano de taijutsu +30%. Depois: −2 por 7 dias nos modificadores de FOR, AGI e CON."],
      ["6º portão · Visão (Keimon)", "Requer nível 30, CON 40, Pele de Chakra 3 e Fluxo de Chakra 3. Abrir: 55 de Chakra no total. Por turno: 16% do Vigor e 12% do HP. FOR e AGI +180%, PER +60%, dano de taijutsu +40%. Libera Pavão do Amanhecer. Depois: −2 por 10 dias nos modificadores de FOR, AGI e CON."],
      ["7º portão · Maravilha (Kyōmon)", "Requer nível 35, CON 50, Vitalidade Contínua 5. Abrir: 75 de Chakra no total. Por turno: 22% do Vigor e 18% do HP. FOR e AGI +250%, PER +80%, dano de taijutsu +60%. Libera Tigre Diurno. Depois: −3 por 14 dias nos modificadores de FOR, AGI e CON."],
      ["8º portão · Morte (Shimon)", "Requer nível 35, CON 60, Recuperação de Fôlego 5, aprovação da ADM e cena de sacrifício. Abrir: perfurar o peito com o polegar. Por turno: 20% do HP, sem cura que evite o fim. FOR e AGI +500%, PER +150%, dano de taijutsu +100%. Libera Elefante do Anoitecer e Guy Noturno. Depois: morte."],
      ["Dano com portão aberto", "Golpe corporal sem arma: (golpe do rank + FOR com o portão ÷ 5) × (1 + dano de taijutsu do portão). Armas e jutsus não recebem esse dano. No rank B com FOR 90, o golpe padrão causa 131 no 5º, 197 no 7º e 336 no 8º."],
      ["Cura e limites", "Cura funciona até o 7º portão. Os bônus são o total de cada portão e não aumentam HP, Chakra ou Vigor máximos. A tabela completa está na página de Regras, em Oito Portões Internos."]
    ]
  },
  "acervo-metodo-de-respiracao-dos-sete-paraisos": {
    status: "Aprovada",
    summary: "Respiração que fortalece o corpo em três ativações, paga só com Vigor.",
    uses: ["Suporte"],
    facts: { "Custo e dano no RPG": "Por ativação, veja abaixo" },
    related: ["acervo-modo-dos-oito-portoes-internos"],
    sections: [
      ["1ª ativação", "FOR e AGI +30%. Por turno: 5% do Vigor máximo."],
      ["2ª ativação", "FOR e AGI +60%. Por turno: 8% do Vigor máximo."],
      ["3ª ativação", "FOR e AGI +85% e +20% de dano no taijutsu sem arma. Por turno: 11% do Vigor máximo."],
      ["Durante a respiração", "Não gasta HP. Ignora os primeiros stacks de Exaustão e dá +1 situacional em aproximação e ataque silenciosos."],
      ["Limites", "Não soma com os Oito Portões. Ao encerrar, entram 2 stacks de Exaustão na 1ª e na 2ª ativação e 3 stacks na 3ª."]
    ]
  },
  "acervo-bisturi-de-chakra": {
    summary: "Forma uma lâmina de Chakra de contato para uso médico ou ofensivo.",
    uses: ["Suporte", "Ataque"],
    related: ["fluxo-de-chakra", "canalizacao-micro"],
    sections: [
      ["Execução em teste", "Modele a lâmina junto à mão. O uso clínico aplica CTR quando houver risco ou dificuldade. O uso defensivo do alvo e o custo de sustentação entram na ficha final."],
      ["Confronto em teste", "Em combate, resolva o contato primeiro. Use CTR contra CON apenas para um efeito interno que a técnica preveja. O dano e o efeito interno têm resolução própria."]
    ]
  },
  "acervo-agulha-de-chakra": {
    summary: "Dispara uma agulha de Chakra contra um alvo.",
    uses: ["Ataque"],
    related: ["canalizacao-micro"],
    sections: [
      ["Execução em teste", "Forme a agulha e use o alcance do projétil. A distância de Canalização Micro vale para aplicações diretas de Chakra e não amplia o disparo."],
      ["Confronto em teste", "Compare TEC com TEC para acertar ou use a regra de bloqueio do projétil. Defina na ficha final o que acontece quando a agulha alcança o alvo."]
    ]
  },
  "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo": {
    japanese: "Katon: Gōkakyū no Jutsu",
    summary: "Projeta fogo para atingir alvos à frente do conjurador.",
    uses: ["Ataque"],
    related: ["selos-de-mao", "parede-de-agua"],
    sections: [
      ["Execução", "O usuário projeta fogo à frente. Confira os selos registrados na fonte da técnica."]
    ]
  },
  "acervo-flauta-demoniaca-correntes-ilusorias-de-som": {
    summary: "Imobiliza por meio de uma ilusão transmitida pelo som da flauta.",
    uses: ["Contenção"],
    sections: [
      ["Execução", "A melodia da flauta transmite a ilusão aos alvos que a escutam."]
    ]
  },
  "acervo-lotus-frontal": {
    summary: "Técnica corporal que depende de controlar o alvo antes do impacto.",
    uses: ["Ataque", "Contenção"],
    sections: [
      ["Execução em teste", "Resolva a aproximação e verifique a possibilidade de agarrar o alvo antes de aplicar a sequência."],
      ["Confronto em teste", "Quando houver possibilidade de escapar do agarrão, o alvo pode responder com FOR ou AGI conforme a situação. Custo em Vigor e dano de impacto ainda precisam ser definidos."]
    ]
  },
  "acervo-coercao-sharingan": {
    summary: "Genjutsu associado ao Sharingan que se impõe sobre o alvo.",
    uses: ["Contenção"],
    sections: [
      ["Execução em teste", "A ficha deverá definir como o alvo fica exposto ao efeito visual e qual acesso ao Sharingan será exigido no RPG."],
      ["Confronto em teste", "Quando houver exposição válida, compare CTR com ESP. A detecção do efeito e sua quebra posterior têm condições próprias. Ainda falta definir o efeito por margem e sua duração."]
    ]
  },
  "acervo-tecnica-de-caminhada-aquatica": {
    summary: "Sustenta o personagem sobre água por meio da aplicação de Chakra.",
    uses: ["Mobilidade"],
    related: ["chakra-nos-pes"],
    sections: [
      ["Execução em teste", "Use Chakra nos Pés 2 para caminhar sobre água calma, 4 para atravessar uma superfície instável e 5 para correr onde a técnica for aplicável."],
      ["Confronto em teste", "Use CTR quando uma perturbação ameaçar a sustentação. Uma vez firme, use a resposta física aplicável para se mover ou esquivar."]
    ]
  }
};
