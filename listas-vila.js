// Listas de pessoas da vila: vila_listas/{vila} com members, memberNicks, vices, convidados, convidadosNicks e convidadosPor (nick de quem convidou).
// O banco só mostra a quem é da vila, aos convidados e à ADM. Antes ficavam abertas em map_locations.
import { db } from "./oauth.js";
import { collection, deleteField, doc, getDoc, getDocs, query, runTransaction, setDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const CAMPOS = ["members", "memberNicks", "vices", "convidados", "convidadosNicks", "convidadosPor"];
// O País de Hinode é aberto a todos: as listas dele continuam no próprio lugar.
const VILA_ABERTA = "pais-exemplo-hinode";
const negado = error => error?.code === "permission-denied";
const lista = valor => Array.isArray(valor) ? valor : [];

export const listasRef = vilaId => doc(db, "vila_listas", vilaId);
export async function lerListas(vilaId) {
  try { return (await getDoc(listasRef(vilaId))).data() ?? null; }
  catch (error) { if (negado(error)) return null; throw error; }
}

// Vilas em que a ficha está como membro ou convidada: Map id → listas.
export async function listasDaFicha(fichaId) {
  try {
    const achadas = await Promise.all(["members", "convidados"].map(campo =>
      getDocs(query(collection(db, "vila_listas"), where(campo, "array-contains", fichaId)))));
    return new Map(achadas.flatMap(({ docs }) => docs).map(item => [item.id, item.data()]));
  } catch (error) {
    if (!negado(error)) throw error;
    // Se o banco recusar a busca para uma ficha vinculada, tenta vila por vila.
    const { docs } = await getDocs(query(collection(db, "map_locations"), where("type", "==", "vila")));
    const lidas = await Promise.all(docs.map(async ({ id }) => [id, await lerListas(id)]));
    return new Map(lidas.filter(([, dados]) => dados && ["members", "convidados"].some(campo => lista(dados[campo]).includes(fichaId))));
  }
}

// Põe as listas dentro de cada vila que esta conta pode ver. "minha" diz quais ler mesmo sem a ficha estar na lista (líder e clã).
export async function juntarListas(vilas, { fichaId, admin = false, minha = () => false }) {
  const [achadas, minhas] = admin
    ? [new Map((await getDocs(collection(db, "vila_listas"))).docs.map(item => [item.id, item.data()])), []]
    : await Promise.all([listasDaFicha(fichaId), Promise.all(vilas.filter(minha).map(async ({ id }) => [id, await lerListas(id)]))]);
  for (const [id, dados] of minhas) if (dados) achadas.set(id, dados);
  for (const vila of vilas) if (achadas.has(vila.id)) Object.assign(vila, achadas.get(vila.id), { listasGravadas:true });
}

// A primeira gravação cria o documento inteiro; as seguintes só mexem no que mudou.
export function gravarListas(vila, mudou, lote) {
  const dados = vila.listasGravadas ? mudou : { ...Object.fromEntries(CAMPOS.map(campo => [campo, lista(vila[campo])])),
    convidadosPor:lista(vila.convidados).map((_, i) => vila.convidadosPor?.[i] ?? ""), ...mudou };
  return lote ? lote.set(listasRef(vila.id), dados, { merge:true }) : setDoc(listasRef(vila.id), dados, { merge:true });
}

// ADM: tira de map_locations as listas antigas, que todos liam, e guarda em vila_listas.
export async function trancarListas(vilas) {
  let mudaram = 0;
  for (const { id } of vilas.filter(vila => vila.id !== VILA_ABERTA)) {
    const ref = doc(db, "map_locations", id);
    mudaram += await runTransaction(db, async transaction => {
      const [lugar, novas] = [await transaction.get(ref), await transaction.get(listasRef(id))];
      const antigas = CAMPOS.filter(campo => campo in (lugar.data() ?? {}));
      if (!antigas.length) return 0;
      if (!novas.exists()) {
        const { members, memberNicks, vices, convidados, convidadosNicks } = lugar.data();
        const nicks = (ids, nomes) => lista(ids).map((_, i) => lista(nomes)[i] ?? "Jogador");
        transaction.set(novas.ref, { members:lista(members), memberNicks:nicks(members, memberNicks), vices:lista(vices).filter(uid => lista(members).includes(uid)),
          convidados:lista(convidados), convidadosNicks:nicks(convidados, convidadosNicks), convidadosPor:lista(convidados).map(() => "") });
      }
      transaction.update(ref, Object.fromEntries(antigas.map(campo => [campo, deleteField()])));
      return 1;
    });
  }
  return mudaram;
}
