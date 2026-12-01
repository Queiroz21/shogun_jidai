const jutsuDrafts = {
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
      ["Confronto em teste", "Resolva a precisão contra uma esquiva plausível ou use a regra de bloqueio do projétil. Defina na ficha final o que acontece quando a agulha alcança o alvo."]
    ]
  },
  "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo": {
    japanese: "Katon: Gōkakyū no Jutsu",
    summary: "Projeta fogo para atingir alvos à frente do conjurador.",
    uses: ["Ataque"],
    related: ["selos-de-mao", "parede-de-agua"],
    sections: [
      ["Execução no lote v3", "Custa 25 CK, sem manutenção, com recarga de 2 turnos. A lista de selos do manual está registrada com a contagem em revisão. O efeito se propaga em leque ou esfera expansiva a 5–15 m."],
      ["Confronto no lote v3", "Use Teste Difícil de Esquiva contra o dano térmico pesado. Suiton de Rank C ou superior pode mitigar ou anular o ataque."]
    ]
  },
  "acervo-flauta-demoniaca-correntes-ilusorias-de-som": {
    summary: "Imobiliza por meio de uma ilusão transmitida pelo som da flauta.",
    uses: ["Contenção"],
    sections: [
      ["Execução no lote v3", "Toque a flauta para atingir alvos na área auditiva de 5–20 m. Custa 50 CK para ativar e 20 CK por turno para manter. A recarga é de 3 turnos."],
      ["Confronto no lote v3", "Use Teste Superior de Resistência ou Controle de Chakra. O efeito pode ser quebrado com Kaijutsu Rank B ou superior, dor grave ou interrupção de quem toca. Proteção acústica vedada impede a transmissão no cenário de teste."]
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
      ["Confronto em teste", "Quando houver exposição válida, teste CTR contra ESP. A detecção do efeito e sua quebra posterior têm condições próprias. Ainda falta definir o efeito por margem e sua duração."]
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
