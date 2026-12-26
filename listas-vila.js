// Listas de pessoas da vila: vila_listas/{vila} com members, memberNicks, vices, convidados, convidadosNicks,
// convidadosPor e convidadosPorId (nick e ficha de quem convidou).
// O banco só mostra a quem é da vila, aos convidados e à ADM. Antes ficavam abertas em map_locations.
import { db } from "./oauth.js";
import { collection, deleteField, doc, getDoc, getDocs, query, runTransaction, setDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const CAMPOS = ["members", "memberNicks", "vices", "convidados", "convidadosNicks", "convidadosPor", "convidadosPorId"];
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

// Convites da vila, um por convidado. Os de antes da marca ficam sem o nome de quem convidou.
export const convitesDe = vila => lista(vila?.convidados).map((id, i) => ({ id, nick:lista(vila.convidadosNicks)[i] ?? "Jogador",
  por:lista(vila.convidadosPor)[i] ?? "", porId:lista(vila.convidadosPorId)[i] ?? "" }));
const emListas = convites => ({ convidados:convites.map(({ id }) => id), convidadosNicks:convites.map(({ nick }) => nick),
  convidadosPor:convites.map(({ por }) => por), convidadosPorId:convites.map(({ porId }) => porId) });

// Muda os convites sobre a lista que está no banco agora: dois moradores podem convidar ao mesmo tempo.
export async function mudarConvites(vila, mudar) {
  const novos = await runTransaction(db, async transaction => {
    const snap = await transaction.get(listasRef(vila.id)), atual = snap.data() ?? vila;
    const mudou = emListas(mudar(convitesDe(atual)));
    gravarListas({ ...vila, ...atual, listasGravadas:snap.exists() }, mudou, transaction);
    return mudou;
  });
  Object.assign(vila, novos, { listasGravadas:true });
}

// A primeira gravação cria o documento inteiro; as seguintes só mexem no que mudou.
export function gravarListas(vila, mudou, lote) {
  const dados = vila.listasGravadas ? mudou : { ...Object.fromEntries(CAMPOS.map(campo => [campo, lista(vila[campo])])),
    ...emListas(convitesDe(vila)), ...mudou };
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
      // Sem este documento, os moradores ainda não conseguem convidar.
      if (!antigas.length && novas.exists()) return 0;
      if (!novas.exists()) {
        const { members, memberNicks, vices } = lugar.data();
        const nicks = (ids, nomes) => lista(ids).map((_, i) => lista(nomes)[i] ?? "Jogador");
        transaction.set(novas.ref, { members:lista(members), memberNicks:nicks(members, memberNicks), vices:lista(vices).filter(uid => lista(members).includes(uid)),
          ...emListas(convitesDe(lugar.data())) });
      }
      if (antigas.length) transaction.update(ref, Object.fromEntries(antigas.map(campo => [campo, deleteField()])));
      return 1;
    });
  }
  return mudaram;
}
