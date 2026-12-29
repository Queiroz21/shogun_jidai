// Peça amaldiçoada do mercado negro pode ter mentira: 5% de a maldição não existir; se ela existir, 10% de o efeito
// não existir. A sorte sai da hora em que o banco gravou a compra, e o firestore.rules refaz a mesma conta.
import { doc, getDocFromServer, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const podeMentir = catalogId => /^maldito-/.test(catalogId || "") && !catalogId.endsWith("par-de-sharingan");
export const AVISOS = { "sem-maldicao":"A maldição era mentira: esta peça não cobra nada.", "sem-efeito":"O efeito era mentira: a peça não faz o que o mercador contou." };

export async function sorteDaPeca(quando, catalogId) {
  const texto = `${quando.seconds * 1000 + Math.floor(quando.nanoseconds / 1e6)}:${quando.nanoseconds}:${catalogId}`;
  const [a, b] = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)));
  return a < 13 ? "sem-maldicao" : b < 26 ? "sem-efeito" : "normal";
}
export function descricaoSelada(descricao, sorte) {
  if (sorte === "sem-maldicao") return descricao.replace(/Maldição: .*?(?= Uma aura|$)/, AVISOS[sorte]);
  if (sorte === "sem-efeito") return descricao.replace(/Efeito: .*?(?= Maldição: )/, AVISOS[sorte]);
  return descricao;
}
// Sela uma compra ainda não selada. Devolve a sorte dela, ou null quando a peça não entra no sorteio.
export async function selarPeca(db, fichaId, itemId) {
  const bolsa = doc(db, "player_inventory", fichaId, "items", itemId), item = (await getDocFromServer(bolsa)).data();
  if (!item?.selavel || !podeMentir(item.catalogId)) return null;
  if (item.sorte) return item.sorte;
  const sorte = await sorteDaPeca(item.adquiridoEm, item.catalogId);
  await updateDoc(bolsa, { sorte, descricao:descricaoSelada(item.descricao, sorte) });
  return sorte;
}
