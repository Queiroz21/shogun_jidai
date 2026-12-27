// Vender ao mercador: na loja (loja.js) e nas carroças do mapa (mercadores.js). Paga na hora, 15% abaixo da loja.
// Mudou valor, tipo ou recusa aqui? Mude também precoDoMercador em firestore.rules.
import { db } from "./oauth.js";
import { doc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { priceBand, staplePrices } from "./economia-exploracao.js?v=caixas1";

const PAGA = 85;  // por cento do preço da loja
const TIPOS = ["Armas", "Armaduras", "Pergaminhos", "Poção", "Consumível", "consumivel", "Bento"];
const RECUSAS = [
  ["mercadoNegro", "Nenhum mercador da estrada põe a mão numa peça com essa aura."],
  ["vilaRoubada", "O mercador reconhece item roubado e não compra."],
  ["kitInicial", "O mercador não compra itens do kit inicial."],
  ["preparadoEm", "O mercador não compra comida caseira. Anuncie para os jogadores."]
];
const inteiro = valor => Number.isInteger(valor) && valor > 0;
export const unidades = item => item.quantidade ?? 1;

// { preco } por unidade, ou { recusa } com o motivo.
// Comprado na loja ou em restaurante: 85% do que a pessoa pagou, para revenda nunca dar lucro.
// Feito, ganho ou comprado de jogador: 85% do preço fixo da loja, se tiver, ou do menor preço dela naquele rank.
const precoFixo = item => staplePrices[item.ranking]?.[item.type === "Bento" ? "bento" : String(item.catalogId || "").replace(/^basico-/, "")];
export function ofertaDoMercador(item) {
  for (const [campo, recusa] of RECUSAS) if (campo in item) return { recusa };
  const rank = item.ranking, faixa = ["E", "D", "C", "B", "A"].includes(rank) ? priceBand(rank) : null;
  if (!faixa) return { recusa:rank === "S" || rank === "SS" ? "Rank S é caro demais para o bolso do mercador. Anuncie para os jogadores." : "Item sem rank: o mercador não sabe avaliar." };
  const comprado = !("quantidade" in item) || ("compradoEm" in item && !("deJogador" in item));
  const base = item.catalogId === "basico-farinha" ? 625
    : comprado && inteiro(item.preco) ? Math.min(item.preco, faixa[1])
    : TIPOS.includes(item.type) ? precoFixo(item) ?? faixa[0] : 0;
  const preco = Math.floor(base * PAGA / 100);
  return preco ? { preco } : { recusa:"O mercador só compra o que a loja vende. Matéria-prima vai para os jogadores ou para o estoque da vila." };
}

// Os maços do mesmo item, do mais bem pago ao mais barato, com o total das "quantidade" primeiras unidades.
export function contaDaVenda(itens, quantidade) {
  const partes = [];
  let total = 0, falta = quantidade;
  for (const { item, preco } of itens.map(item => ({ item, preco:ofertaDoMercador(item).preco })).filter(({ preco }) => preco).sort((a, b) => b.preco - a.preco)) {
    if (!falta) break;
    const usadas = Math.min(falta, unidades(item));
    partes.push({ id:item.id, quantidade:usadas, preco });
    total += usadas * preco; falta -= usadas;
  }
  return { partes, total, falta };
}
export const compraveis = itens => itens.reduce((soma, item) => soma + (ofertaDoMercador(item).preco ? unidades(item) : 0), 0);

// O item sai da bolsa e os ryous entram na mesma gravação. As regras do banco refazem a conta.
const venderMaco = (fichaId, { id, quantidade, preco }) => runTransaction(db, async transaction => {
  const ficha = doc(db, "fichas", fichaId), bolsa = doc(db, "player_inventory", fichaId, "items", id);
  const [pessoa, guardado] = await Promise.all([transaction.get(ficha), transaction.get(bolsa)]);
  const item = guardado.data(), tem = item ? unidades(item) : 0;
  if (!item || item.vendido || item.forSale || item.consumido || tem < quantidade) throw new Error("Esse item não está mais na sua bolsa.");
  if (pessoa.data()?.progressionStatus === "legacy_frozen") throw new Error("Esta ficha é antiga e está congelada.");
  if (ofertaDoMercador(item).preco !== preco) throw new Error("O preço mudou. Abra o item de novo.");
  const valor = preco * quantidade, ryous = (pessoa.data()?.ryous ?? 0) + valor;
  transaction.update(bolsa, { vendaMercador:{ valor, em:serverTimestamp() },
    ...(tem === quantidade ? { vendido:true, vendidoEm:serverTimestamp() } : { quantidade:tem - quantidade }) });
  transaction.update(ficha, { ryous, ultimaCompra:id });
  return ryous;
});
// Uma gravação por maço. Se uma falhar no meio, o erro diz o que já foi vendido.
export async function venderAoMercador(fichaId, itens, quantidade) {
  const { partes, total, falta } = contaDaVenda(itens, quantidade);
  if (!partes.length || falta) throw new Error("O mercador não compra essa quantidade.");
  let ryous, vendidas = 0, recebido = 0;
  for (const parte of partes) {
    try { ryous = await venderMaco(fichaId, parte); } catch (error) {
      const motivo = error.code === "permission-denied" ? "O banco recusou a venda." : error.message;
      throw new Error(vendidas ? `${motivo} Antes disso, ${vendidas} unidade(s) foram vendidas por ${recebido.toLocaleString("pt-BR")} ryous.` : motivo);
    }
    vendidas += parte.quantidade; recebido += parte.quantidade * parte.preco;
  }
  return { ryous, total };
}
