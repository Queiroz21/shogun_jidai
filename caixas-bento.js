// Caixas de bento: quando o bento é gasto, a caixa vazia volta para a bolsa do jogador, até completar os usos dela.
// No item, "usados" é quantas vezes a caixa já foi usada; no bento, "caixa" = { id, usados } diz em qual caixa ele foi montado.
// Mudou os usos aqui? Mude também o texto das caixas em tools/craft/gerar-oficios.py e data/oficios.json.
export const BOXES = Object.freeze({
  "caixa-de-bento-simples":{ nome:"Caixa de Bento Simples", ranking:"E", icone:"assets/itens/caixa-bento-e.png", usos:3 },
  "caixa-de-bento-laqueada":{ nome:"Caixa de Bento Laqueada", ranking:"D", icone:"assets/itens/caixa-bento-d.png", usos:5 },
  "caixa-termica-de-chakra":{ nome:"Caixa Térmica de Chakra", ranking:"A", icone:"assets/itens/caixa-bento-a.png", usos:10 }
});
// Os bentos B e S vão em pergaminho, que é gasto.
const BOX_OF_RANK = { E:"caixa-de-bento-simples", D:"caixa-de-bento-laqueada", C:"caixa-de-bento-laqueada", A:"caixa-termica-de-chakra" };

const plain = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const isBento = item => plain(item.type || item.tipo) === "bento" || /^bento\b/.test(plain(item.nome || item.name));
export const boxUses = item => Number.isSafeInteger(item?.usados) && item.usados > 0 ? item.usados : 0;
export const boxId = item => {
  const id = String(item?.catalogId || "").replace(/^(basico-|oficio-)/, "");
  return Object.hasOwn(BOXES, id) ? id : Object.keys(BOXES).find(key => plain(BOXES[key].nome) === plain(item?.nome || item?.name)) || "";
};

// Quantos usos a caixa ainda aguenta.
export const boxLeft = item => Math.max(1, (BOXES[boxId(item)]?.usos || 1) - boxUses(item));

// O que volta para a bolsa quando se gastam `amount` unidades de um item: a caixa vazia do bento,
// ou a própria caixa, se ela foi usada para cozinhar na cena. null = nada volta (não leva caixa ou a caixa acabou).
export function returnedBox(item, amount = 1) {
  let id = boxId(item), used = boxUses(item) + 1;
  if (!id) {
    if (!isBento(item)) return null;
    const known = Object.hasOwn(BOXES, item.caixa?.id || "");
    id = known ? item.caixa.id : BOX_OF_RANK[item.ranking || item.rank || "E"];  // bento comprado ou de missão: a caixa é nova
    used = known ? Math.max(1, boxUses(item.caixa)) : 1;
  }
  const box = BOXES[id];
  if (!box || used >= box.usos) return null;
  const left = box.usos - used;
  return { nome:box.nome, descricao:`Caixa vazia, de volta de um bento. Aguenta mais ${left} uso${left > 1 ? "s" : ""}.`, icone:box.icone,
    preco:0, ranking:box.ranking, type:"Material", catalogId:id, quantidade:amount, usados:used };
}
