// Artigo da Wiki de cada skill da árvore. Usado pela árvore e pela ficha copiada.
// O ID da árvore distingue habilidades com nomes iguais em ramos diferentes.
const WIKI_ARTICLE_BY_SKILL_ID = {
  mm_3913687909: "lamina-aquatica",
  conexao_solo: "conexao-com-o-solo",
  distribuicao_selo_mao: "selos-de-mao",
  predicao_de_movimento: "predicao-movimento",
  visao_por_de_baixo_da_roupa: "visao-por-debaixo-da-roupa",
  leitura_sensorial_de_medio_alcance: "leitura-sensorial-medio-alcance",
  precisao_de_golpe_interno: "precisao-golpe-interno",
  fechamento_de_tenketsu_basico: "fechamento-tenketsu-basico",
  sequencia_de_impulso_palmadas: "sequencia-impulsos-palmadas",
  ambidestresia: "ambidestria",
  fechamento_de_tenketsu_intermediario: "fechamento-tenketsu-intermediario",
  dominio_katon: "dominio-katon",
  deteccao_de_micro_lesoes: "deteccao-microlesoes",
  dominio_doton: "dominio-doton",
  combustao_aprimorada: "combustao-aprimorada",
  impulso_de_chakra_direto: "impulso-chakra-direto",
  leitura_sensorial_de_baixo_alcance: "leitura-sensorial-baixo-alcance",
  atibuicao_caracteristica: "atribuicao-de-caracteristica",
  liberacao_de_chakra_por_tenketsu_extremo: "liberacao-tenketsu-extrema",
  leitura_de_chakra_basica: "leitura-chakra-basica-sharingan",
  treinamento_de_menssageiro: "treinamento-de-mensageiro",
  juken_avancado: "juuken-avancado",
  identificacao_de_pontos_de_chakra: "identificacao-pontos-chakra",
  contra_golpe_de_arremesso: "contra-golpe-de-arremesso",
  impulso_de_chakra_focal: "impulso-chakra-focal",
  injecao_de_chakra_a_distancia: "injecao-chakra-distancia",
  precisao_visual_byakugan: "precisao-visual-byakugan",
  liberacao_de_chakra_por_tenketsu: "liberacao-chakra-tenketsu",
  dominio_fuuton: "dominio-fuuton",
  visao_de_chakra_avancado: "visao-chakra-avancada-byakugan",
  percepcao_de_fluxo_intermediaria: "percepcao-fluxo-intermediaria-byakugan",
  fios_ativacao: "fios-ativacao",
  dispersores_fumaca: "dispersores-fumaca",
  preparacao_armadilhas: "preparacao-armadilhas"
};

const WIKI_SKILL_SLUGS = {
  "Katon": "afinidade-katon",
  "Suiton": "afinidade-suiton",
  "Raiton": "afinidade-raiton",
  "Fuuton": "afinidade-fuuton",
  "Doton": "afinidade-doton",
  "Ativação Inicial": "ativacao-inicial-byakugan",
  "Percepção de Fluxo Básica": "percepcao-fluxo-basica-byakugan",
  "Percepção Aprimorada": "percepcao-aprimorada-sharingan",
  "Leitura de Vestígios Naturais": "leitura-vestigios-naturais"
};

export function wikiSkillSlug(skill) {
  if (typeof skill.wikiArticleId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.wikiArticleId)) {
    return skill.wikiArticleId;
  }
  if (Object.hasOwn(WIKI_ARTICLE_BY_SKILL_ID, skill.id)) return WIKI_ARTICLE_BY_SKILL_ID[skill.id];
  if (Object.hasOwn(WIKI_SKILL_SLUGS, skill.name)) return WIKI_SKILL_SLUGS[skill.name];
  return String(skill.name || skill.id || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
