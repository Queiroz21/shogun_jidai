// Ícone de cada local do mapa mundi (assets/map-icons/locais, desenhados em tools/icones-mapa).
// Criação de jogador: o tema sai do nome, então um local novo já nasce com o desenho certo. Sem tema, vale o tipo.
const semAcento = texto => String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const TEMAS = [
  [/\b(fazenda|sitio|rancho|arrozal|granja)/, "fazenda"],
  [/\b(mercador|caravana|carroca)/, "mercadores"],
  [/\b(entreposto|mercado|feira|loja|comerci|armazem)/, "entreposto"],
  [/\b(erva|medicina)/, "ervas"],
  [/\b(vegeta|horta|verdura|legume|plantacao)/, "horta"],
  [/\b(acampamento|caca|cacada)\b/, "acampamento"],
  [/\bruinas?\b/, "ruinas"],
  [/\bencontro/, "encontro"]
];
const COM_TEMA = ["ponto", "evento", "territorio"];
const TIPOS = ["dojo", "fogueira", "territorio", "ponto", "evento", "covil", "esconderijo", "ruinas", "santuario", "adm", "bijuu"];
const RUINAS = ["hattori", "hoshi", "juugo", "kaguya", "morino", "shimura", "uzumaki"];
const PADROES = ["acampamento", "ancoradouro", "caravana", "casa-de-jogo", "fortaleza", "mina", "palafitas", "pedagio"];
const FAZENDAS = 3;

export function iconeDoLocal(tipo, item = null) {
  if (item?.territorio || tipo === "bandidos") return `bandidos-${PADROES.includes(item?.territorio?.padrao) ? item.territorio.padrao : "acampamento"}`;
  if (item?.ruinaDoCla) {
    const cla = semAcento(item.ruinaDoCla);
    return RUINAS.includes(cla) ? `ruina-${cla}` : "ruinas";
  }
  // Local secreto da ADM: "adm" é só a gaveta; o que ele é está em placeType.
  const real = tipo === "adm" && TIPOS.includes(item?.placeType) ? item.placeType : tipo;
  if (item?.placeType === "bandidos") return "bandidos-acampamento";
  if (COM_TEMA.includes(real)) {
    const nome = semAcento(item?.name);
    const tema = TEMAS.find(([regra]) => regra.test(nome))?.[1];
    // Fazendas vizinhas não ficam iguais: o nome escolhe um dos três desenhos, sempre o mesmo.
    if (tema === "fazenda") return `fazenda-${[...nome.replace(/ \((em analise|secreto)\)$/, "")].reduce((soma, letra) => (soma * 3 + letra.charCodeAt(0)) % 9973, 0) % FAZENDAS + 1}`;
    if (tema) return tema;
  }
  return TIPOS.includes(real) ? real : "ponto";
}
