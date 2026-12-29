// Busca por palavras (BM25) nos trechos da Wiki. O mesmo tratamento de texto vale para o índice e para a pergunta.
const vazias = new Set(("a as o os um uma uns umas de da das do dos em na nas no nos num numa e ou se para por pra pro pros com sem ao aos que q quem qual quais quando quanto quanta quantos quantas onde como "
  + "eu tu ele ela meu minha seu sua me te voce vc esse essa este esta isso isto mais muito ja so tambem tem ter tenho ha foi ser sou era sao estou esta posso pode quero queria gostaria saber sobre "
  + "diz diga fala fale explica explique ajuda ajude favor oi ola tudo bem acho seria algum alguma alguem pessoal existe existem entre ate jogo rpg shogun jidai").split(" "));

const semAcento = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Corta plural e flexões comuns. Errar pouco aqui basta, porque índice e pergunta passam pelo mesmo corte.
function raiz(palavra) {
  if (palavra.length < 5 || /\d/.test(palavra)) return palavra.length === 4 && palavra.endsWith("s") ? palavra.slice(0, -1) : palavra;
  let p = palavra.replace(/(?:coes|cao)$/, "c").replace(/oes$/, "ao").replace(/ais$/, "al").replace(/eis$/, "el").replace(/ns$/, "m").replace(/(?<=r|z)es$/, "").replace(/s$/, "");
  if (p.length > 5) p = p.replace(/(?:ando|endo|indo|aram|eram|iram)$/, "").replace(/(?:ou|am|em)$/, "");
  if (p.length >= 5) p = p.replace(/(?:ar|er|ir)$/, "");
  if (p.length > 4) p = p.replace(/[aeo]$/, "");
  return p;
}

export function termos(texto) {
  // "rank A" e "rank E" viram uma palavra só; soltas, essas letras seriam descartadas como artigo e conjunção.
  return (semAcento(texto).replace(/\br(?:ank|anque)[ :]+(ss|[edcbas])\b/g, "rank rank$1").match(/[a-z0-9]+/g) ?? []).filter(p => !vazias.has(p)).map(raiz);
}

// Nome de verbete para comparar por inteiro. "Gatsūga", "Gatsuuga" e "Gatsuga" ficam iguais.
export const nomeExato = texto => (semAcento(texto).match(/[a-z0-9]+/g) ?? []).join(" ").replace(/uu/g, "u").replace(/o[uo]/g, "o").replace(/ no jutsu$/, "");

// Jeitos comuns de os jogadores perguntarem a mesma coisa.
const sinonimos = {
  apr:["aprend", "filler"], aprend:["filler"], trein:["filler", "aprend"],
  cachorr:["cao", "cae", "lobo", "canin"], cao:["cachorr", "lobo"], cae:["cachorr", "lobo"],
  marmit:["bento"], bent:["marmit", "viag", "rank"], bicho:["animal"], pres:["animal", "cac"], fauna:["animal"], hp:["vida"], vida:["hp"], mana:["chakr"], ch:["chakr"],
  critic:["plen", "acert"], precis:["tec", "situacional"], d20:["dad"], rol:["dad"], tsug:["tsuug", "sobr"], tsuug:["tsug"], gatsug:["tsug"], baik:["akimich"], ninken:["cao"], frasc:["venen"], soco:["punh", "fisic"], grana:["ryou"], dinheir:["ryou"], reputac:["aprovac"], fam:["aprovac"], ap:["aprovac"], filler:["trein", "aprend"], golp:["fisic"],
  summon:["invocac"], kuchiyos:["invocac"], invoc:["invocac"], loot:["colet"], farm:["colet"], ach:["colet", "loc"], encontr:["loc", "colet"], peg:["colet"],
  fir:["fog", "katon"], katon:["fog"], suiton:["agu"], raiton:["rai"], doton:["terr"], fuuton:["vent"], futon:["vent", "fuuton"], renegad:["nukenin", "errant"],
  ganh:["bonus", "vantag", "venc"], fac:["receit"], faz:["receit"], craft:["receit"], acab:["falt", "reserv"], esgot:["falt", "reserv"], zer:["falt", "reserv"], venc:["vantag"], elemental:["vantag"], fraquez:["vantag", "desvantag"], viaj:["rot", "viag"], lev:["exig"],
  forc:["for"], constituic:["con"], agilidad:["agi"], percepc:["per"], intelect:["int"], espirit:["esp"], control:["ctr"], potenc:["pot"], defend:["defes", "guard"], defes:["barreir", "defensiv"],
  cur:["antidot", "pomad"], envenen:["venen", "antidot"], paralis:["paralisi"], roub:["estoqu"], espad:["katan", "kenjutsu"], up:["nivel"], upar:["nivel", "xp"], lvl:["nivel"], lv:["nivel"]
};

function distanciaUm(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

export function criarBusca(indice) {
  const total = indice.trechos.length;
  const media = indice.tamanhos.reduce((a, b) => a + b, 0) / total;
  const { postings } = indice;
  const vocabulario = Object.keys(postings);
  const maiorNome = Math.max(1, ...Object.keys(indice.nomes ?? {}).map(nome => nome.split(" ").length));
  const tem = termo => Object.hasOwn(postings, termo);

  // Do nome mais longo para o mais curto: em "Raikiri Rasengan", o jutsu "Raikiri" sozinho não conta.
  function pelosNomes(pergunta) {
    let palavras = nomeExato(pergunta).split(" ");
    const achados = [];
    for (let tamanho = Math.min(maiorNome, palavras.length); tamanho > 0; tamanho--) {
      for (let i = 0; i + tamanho <= palavras.length; i++) {
        const nome = palavras.slice(i, i + tamanho).join(" ");
        if (nome.includes("|") || !Object.hasOwn(indice.nomes ?? {}, nome)) continue;
        achados.push(...indice.nomes[nome]);
        palavras = palavras.map((palavra, j) => j >= i && j < i + tamanho ? "|" : palavra);
      }
    }
    return [...new Set(achados)].slice(0, 3);
  }

  return function buscar(pergunta, { limite = 7, porPagina = 2, regras = 3 } = {}) {
    const pesos = new Map();
    const poe = (termo, peso) => { if (tem(termo) && (pesos.get(termo) ?? 0) < peso) pesos.set(termo, peso); };
    const pedidos = [...new Set(termos(pergunta))].slice(0, 24);
    for (const termo of pedidos) {
      if (tem(termo)) poe(termo, /^rank[a-s]/.test(termo) ? 2 : 1);
      else if (termo.length >= 5) for (const parecido of vocabulario.filter(v => v[0] === termo[0] && distanciaUm(v, termo)).slice(0, 4)) poe(parecido, 0.7);
      for (const outro of sinonimos[termo] ?? []) poe(outro, 0.45);
    }
    const pontos = new Map();
    const cobertura = new Map();
    for (const [termo, peso] of pesos) {
      const lista = postings[termo];
      const df = lista.length / 2;
      const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
      for (let i = 0; i < lista.length; i += 2) {
        const n = lista[i], tf = lista[i + 1];
        const valor = idf * tf * 2.2 / (tf + 1.2 * (0.35 + 0.65 * indice.tamanhos[n] / media));
        pontos.set(n, (pontos.get(n) ?? 0) + valor * peso);
        if (peso >= 0.7) cobertura.set(n, (cobertura.get(n) ?? 0) + 1);
      }
    }
    // Quem reúne mais palavras da pergunta sobe em relação a quem repete uma só.
    const ordenados = [...pontos].map(([n, valor]) => [n, valor * indice.trechos[n][3] * (0.4 + 0.6 * (cobertura.get(n) ?? 0) / Math.max(1, pedidos.length))])
      .sort((a, b) => b[1] - a[1]);
    const usados = new Map();
    const resultado = [];
    const incluidos = new Set();
    const inclui = ([n, valor]) => {
      const [titulo, url, texto, peso] = indice.trechos[n];
      if (incluidos.has(n)) return;
      // As dúvidas básicas dividem poucas páginas (perfil, mapa, clãs), mas cada uma é um assunto: contam pelo título.
      const pagina = peso >= 1.6 ? `${url} ${titulo}` : url;
      if ((usados.get(pagina) ?? 0) >= porPagina) return;
      usados.set(pagina, (usados.get(pagina) ?? 0) + 1);
      incluidos.add(n);
      resultado.push({ titulo, url, texto, pontos:valor });
    };
    // Parte das vagas é das páginas de regra, para itens de nome parecido não tomarem o espaço todo.
    const deRegra = ordenados.filter(([n]) => indice.trechos[n][3] >= 1.4).slice(0, regras);
    const reservados = new Set(deRegra.map(([n]) => n));
    // Verbete chamado pelo nome completo, em português ou japonês, vem antes dos parecidos.
    const primeiro = ordenados[0]?.[1] ?? 1;
    pelosNomes(pergunta).forEach((n, i) => inclui([n, primeiro + 3 - i]));
    for (const candidato of ordenados) {
      if (resultado.length >= limite - deRegra.length) break;
      if (!reservados.has(candidato[0])) inclui(candidato);
    }
    deRegra.forEach(inclui);
    resultado.sort((a, b) => b.pontos - a.pontos);
    return resultado;
  };
}
