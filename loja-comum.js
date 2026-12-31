// O que a loja (loja.js) e os mercadores do mapa (mercadores.js) dividem: catálogo, estoque do ciclo e compra.
import { db } from "./oauth.js";
import { collection, doc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { carouselMix, staplePacks, staplePrices, stockCycle, stockLimits } from "./economia-exploracao.js?v=fio1";

export const storefrontRank = item => String(item.ranking || item.rank || "E").toUpperCase();
const lerJSON = url => fetch(url).then(response => {
  if (!response.ok) throw new Error(`Catálogo indisponível: ${url}`);
  return response.json();
});
// Básico sem efeito próprio (água, farinha, argila): a loja diz o que vende e onde conseguir sem comprar.
const LOJA_VENDE = { agua:"Garrafa de água: o preço é do vasilhame.", farinha:"Saco com 2 farinhas: dá para 2 bentos." };
const comoConseguir = item => [LOJA_VENDE[item.id],
  item.origem ? `De graça em ${item.origem}.` : "",
  item.ingredientes ? `Também se faz em ${item.estacao} com ${item.ingredientes.map(i => `${i.qtd}× ${i.nome || i.item}${i.rank ? ` ${i.rank}` : ""}`).join(" e ")}.` : ""
].filter(Boolean).join(" ");
// Básicos E e D (preço fixo em economia-exploracao.js), itens de ofício (crafted) e os que podem cair no carrossel (pool).
export const readCatalogs = Promise.all([lerJSON("data/craft.json?v=revisao1"), lerJSON("data/oficios.json?v=revisao1")]).then(([craft, oficios]) => {
  const staples = [];
  for (const item of craft.itens) {
    const rank = storefrontRank(item);  // água, farinha e argila não têm rank no catálogo: contam como E
    const price = staplePrices[rank]?.[item.id];
    if (price) staples.push({ id:`basico-${item.id}`, nome:item.nome, descricao:item.funcao || comoConseguir(item), icone:item.loja?.icone,
      pacote:staplePacks[item.id] || 1, unidade:item.unidade || "", preco:price, ranking:rank, type:item.tipo === "consumivel" ? "Consumível" : "Material" });
  }
  for (const bento of oficios.bentos || []) {
    const price = staplePrices[bento.rank]?.bento;
    if (price) staples.push({ id:`basico-${bento.id}`, nome:bento.nome, descricao:bento.alcance || "",
      icone:`assets/itens/${bento.sprite || bento.id}.png`, preco:price, ranking:bento.rank, type:"Bento", regiao:bento.regiao });
  }
  const tipos = { armas:"Armas", armaduras:"Armaduras", pergaminhos:"Pergaminhos", pocoes:"Poção" };
  const crafted = Object.entries(tipos).flatMap(([lista, type]) => (oficios[lista] || [])
    .map(item => ({ id:`oficio-${item.id}`, nome:item.nome, ranking:item.rank, type, regiao:item.regiao, criador:item.criador, detalhes:{ tipo:item.tipo_desc || item.tipo, classe:item.classe, dano:item.dano_base, bonus:item.bonus_tecnica, alcance:item.alcance, atributo:item.atributo_dano, defesa:item.def, slot:item.slot, efeito:item.propriedade || item.efeito },
      icone:`assets/itens/${item.sprite || item.id}.png`,
      descricao:item.descricao || item.efeito || item.funcao || [item.tipo, item.dano_base && `dano ${item.dano_base}, +${item.bonus_tecnica} em técnica`, item.slot, item.def && `DEF ${item.def}`].filter(Boolean).join(", ") })));
  const pool = crafted.filter(item => Object.hasOwn(carouselMix, item.ranking));
  const consumables = new Map([
    ...craft.itens.filter(item => item.tipo === "consumivel"),
    ...(oficios.bentos || []).map(bento => ({ ...bento, funcao:bento.alcance })),
    ...(oficios.pergaminhos || []).filter(item => item.familia === "etiqueta-explosiva").map(item => ({ ...item, funcao:item.efeito }))
  ].map(item => [item.id, item]));
  return { staples, crafted, pool, consumables };
}).catch(error => { console.warn(error); return { staples:[], crafted:[], pool:[], consumables:new Map() }; });
// Kunai, shuriken e bomba de fumaça comuns (rank E): sempre na prateleira básica. Lista em data/kit-inicial.json.
export const readKitStaples = fetch("data/kit-inicial.json?v=revisao1").then(response => {
  if (!response.ok) throw new Error("Itens comuns indisponíveis.");
  return response.json();
}).then(data => (data.loja_basica || []).map(item => ({ ...item, id:`basico-${item.id}`, ranking:"E" })))
  .catch(error => { console.warn(error); return []; });

// Desconta os ryous, baixa o estoque do ciclo e põe o item na bolsa no mesmo passo. As regras do banco conferem os três.
export async function comprarDaLoja(fichaId, item) {
  const cycle = stockCycle(), { preco } = item;
  if (item.cycle !== cycle) throw new Error("O estoque foi renovado. Abra o item novamente.");
  if (!Number.isInteger(preco) || preco < 0) throw new Error("Preço inválido.");
  const rank = storefrontRank(item), total = stockLimits[rank];
  if (!total) throw new Error("Este item não está à venda na loja.");
  const ficha = doc(db, "fichas", fichaId);
  const owned = doc(collection(db, "player_inventory", fichaId, "items"));
  const balance = doc(db, "store_stock", String(cycle), "items", item.id);
  return runTransaction(db, async transaction => {
    const player = await transaction.get(ficha);
    const stock = await transaction.get(balance);
    const available = player.data()?.ryous ?? 0;
    const sold = stock.data()?.sold ?? 0;
    if (!player.exists() || available < preco) throw new Error("Você não tem Ryous suficientes.");
    if (sold >= total) throw new Error("Este item esgotou no ciclo atual.");
    transaction.update(ficha, { ryous:available - preco, ultimaCompra:owned.id });
    transaction.set(balance, { sold:sold + 1, fichaId, purchaseId:owned.id, price:preco });
    transaction.set(owned, { nome:item.nome, descricao:item.descricao || "", icone:item.icone || "",
      preco, ranking:rank, regiao:item.regiao || "Geral", type:item.type || "",
      catalogId:item.id, ...(item.pacote > 1 ? { quantidade:item.pacote } : {}), adquiridoEm:serverTimestamp() });
    return { ryous:available - preco, restam:total - sold - 1 };
  });
}
