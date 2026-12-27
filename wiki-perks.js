// Perks gerais da árvore que combinam com cada jutsu: [id do perk, o que ele faz por este jutsu].
// São recomendações: qualquer ninja pode comprar, de qualquer clã.
const jutsuPerks = (() => {
  const perks = {
    run: ["reforco-muscular", "Barateia a corrida até a posição de ataque. Não reduz o custo do golpe."],
    jump: ["salto-aprimorado", "Ajuda a alcançar o ponto de partida. Não aumenta o alcance do golpe."],
    punch: ["punho-basico", "Melhora os golpes de punho."],
    pierce: ["punho-perfurante", "Vence parte da proteção do alvo em golpes de punho."],
    combo: ["sequencia-de-punhos", "Ajuda a encadear socos. Não multiplica o dano da ficha."],
    steady: ["resistencia-de-aco", "Ajuda a manter a técnica ativa ao levar dano."],
    sustain: ["jutsu-continuo", "Sustenta técnicas contínuas. O estágio pedido acompanha o Rank."],
    calm: ["aquietar-a-mente", "Ajuda a manter o controle da mente do alvo."],
    sage: ["tranquilidade-do-sabio", "Ajuda a manter a concentração enquanto domina o alvo."],
    plan: ["estrategista-paciente", "Ajuda a preparar a abertura para a técnica entrar."],
    stalk: ["passos-de-cacador", "Ajuda a chegar perto sem ser notado."],
    smell: ["olfato-agucado", "Ajuda a perceber o cheiro da Marcação Dinâmica."],
    filter: ["filtragem-olfativa", "Separa o cheiro da marcação dos outros odores do lugar."],
    track: ["leitura-olfativa", "Ajuda a seguir o alvo marcado até ele entrar no alcance."],
    bare: ["aparo-de-maos-nuas", "Outra forma de aparar um golpe, paga em Vigor."]
  };
  const jutsus = {
    "sobre-presa": "run jump", "presa-sobre-presa": "run jump", "presa-decapita-presa": "run jump", "presa-gemea-celestial": "jump run",
    "presa-de-lobo-sobre-presa": "smell filter track steady sustain", "super-presa-de-lobo-sobre-presa": "steady sustain",
    "punho-de-pistao": "punch pierce", "ataque-desvairado-do-selo-amaldicoado": "punch pierce run", "pressurizacao": "punch combo",
    "machado": "steady sustain", "mergulho": "jump",
    "deflexao": "bare", "pelicula-de-chakra": "sustain steady",
    "tecnica-de-transferencia-de-mente": "calm sage sustain plan", "tecnica-de-destruicao-de-mente": "calm sage sustain",
    "tecnica-dos-clones-de-transferencia-de-mente": "calm sage sustain", "tecnica-de-transferencia-da-mente-por-um-boneco-amaldicoado": "calm plan",
    "formacao-ino-shika-chou": "plan",
    "tecnica-dos-clones-de-insetos": "plan", "tecnica-da-desilusao-do-inseto": "plan stalk", "hiden-extremo-insetos-venenosos": "stalk"
  };
  return {
    "rpg-transformacao-sabia": [perks.steady, perks.sustain],
    ...Object.fromEntries(Object.entries(jutsus).map(([id, keys]) => [`acervo-${id}`, keys.split(" ").map(key => perks[key])]))
  };
})();
