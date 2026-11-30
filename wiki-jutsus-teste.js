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
      ["Execução em teste", "Use a sequência registrada na fonte como ponto de partida para testar Selos de Mão. A geometria da área e a duração da preparação ainda precisam de uma ficha de mesa."],
      ["Confronto em teste", "Teste evasão quando houver rota de saída. Se outra técnica interceptar a bola de fogo, resolva a colisão por potência e propriedades. O dano-base é definido na ficha da técnica."]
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
