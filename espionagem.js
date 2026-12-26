// Espionagem de vilas. O resultado nunca é gravado: o banco compara a força do espião com as defesas a cada leitura.
// vila_defesas/{vila}: vigilância, barreira, sensor (moradores, ADM e quem ao menos empatou).
// vila_indice/{vila}: lotes e prédios (moradores, ADM e quem venceu).
// espionagens/{vila}__{conta}: a tentativa. vigia_vilas/{vila}/registros e identidades: o que o sensor pegou.
import { db } from "./oauth.js";
import { contratoEspiao, CONTRARRASTREAMENTO, forca, nivelSkill, nivelVisto, PRAZO, resumoDefesas } from "./espionagem-regras.js?v=espiao1";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, updateDoc, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const negado = error => error?.code === "permission-denied";
// null quando o documento não existe; undefined quando o banco não deixa ler.
async function espiar(...caminho) {
  try { const snap = await getDoc(doc(db, ...caminho)); return snap.exists() ? snap.data() : null; }
  catch (error) { if (negado(error)) return undefined; throw error; }
}

export async function lerTentativa(vilaId, uid, fichaId) {
  const dados = await espiar("espionagens", `${vilaId}__${uid}`);
  const inicio = dados?.criadoEm?.toMillis?.() ?? 0;
  if (!dados || Date.now() - inicio >= PRAZO) return null;
  return { ...dados, ate:new Date(inicio + PRAZO), destaFicha:dados.fichaId === fichaId };
}

// 0 nada, 1 defesas externas, 2 mapa de dentro, 3 mapa, estoque e moradores.
export async function resultado(vilaId, tentativa) {
  if (!tentativa?.destaFicha) return { nivel:0 };
  const defesas = await espiar("vila_defesas", vilaId);
  if (!defesas) return { nivel:0 };
  return { nivel:nivelVisto(tentativa.forca, defesas.vigilancia), defesas };
}

export async function tentar({ vila, uid, fichaId, ficha, metodo, rotaId }) {
  const aviso = doc(collection(db, "vigia_vilas", vila.id, "registros"));
  const contrato = metodo === "animal" ? contratoEspiao(ficha) : null;
  const meio = metodo === "animal" ? "animal" : "pessoa";
  const valor = forca(ficha, metodo);
  const lote = writeBatch(db);
  lote.set(doc(db, "espionagens", `${vila.id}__${uid}`), { vilaId:vila.id, fichaId, metodo, forca:valor, rotaId, avisoId:aviso.id,
    ...(contrato ? { familia:contrato.familia, indice:contrato.indice } : {}), criadoEm:serverTimestamp() });
  // Gravados sempre: assim o espião não descobre se existe sensor. O banco só mostra aos moradores se existir.
  lote.set(aviso, { meio, criadoEm:serverTimestamp() });
  lote.set(doc(db, "vigia_vilas", vila.id, "identidades", aviso.id), { fichaId, nick:ficha.nick, forca:valor,
    oculto:nivelSkill(ficha, CONTRARRASTREAMENTO) >= 3, criadoEm:serverTimestamp() });
  await lote.commit();
}

export const avisosDaVila = vilaId => query(collection(db, "vigia_vilas", vilaId, "registros"), orderBy("criadoEm", "desc"), limit(10));
// Nome do espião, só para o líder e só quando o espião perdeu sem apagar os rastros.
export const nomeDoEspiao = async (vilaId, avisoId) => (await espiar("vigia_vilas", vilaId, "identidades", avisoId))?.nick ?? "";

export const temSensor = async vilaId => (await espiar("vila_defesas", vilaId))?.sensor === true;
export const indiceDaVila = vilaId => espiar("vila_indice", vilaId);

// Lotes da vila. Pelo índice, cada lote é lido sozinho; sem índice (vila que a ADM ainda não atualizou), pela busca antiga.
export async function lotesDaVila(vilaId) {
  const indice = await indiceDaVila(vilaId);
  if (indice === undefined) return [];
  if (!indice) {
    const snap = await getDocs(query(collection(db, "map_village_lots"), where("locationId", "==", vilaId), limit(200)));
    return snap.docs.map(item => ({ id:item.id, ...item.data() }));
  }
  const lidos = await Promise.all(indice.lotes.map(id => getDoc(doc(db, "map_village_lots", id))));
  return lidos.filter(item => item.exists()).map(item => ({ id:item.id, ...item.data() }));
}

const prediosDe = mapa => (mapa?.pieces ?? []).map(({ type }) => String(type ?? "")).filter(type => type.startsWith("v:")).map(type => type.slice(2));
// Prédios de pé na vila, para quem a vê por dentro. Sem índice, sai dos mapas.
export async function prediosDaVila(vilaId) {
  const indice = await indiceDaVila(vilaId);
  if (indice) return indice.predios;
  const [central, lotes] = await Promise.all([getDoc(doc(db, "map_region_designs", vilaId)), lotesDaVila(vilaId)]);
  return [...new Set([central.data(), ...lotes].flatMap(prediosDe))];
}

// ADM: refaz defesas e índice a partir dos prédios construídos. Devolve quantas vilas mudaram.
export async function atualizarDefesas(vilas) {
  let mudaram = 0;
  for (const { id } of vilas) {
    const [central, lotes, defesas, indice] = await Promise.all([
      getDoc(doc(db, "map_region_designs", id)),
      getDocs(query(collection(db, "map_village_lots"), where("locationId", "==", id), limit(200))),
      getDoc(doc(db, "vila_defesas", id)), getDoc(doc(db, "vila_indice", id))
    ]);
    const predios = [...new Set([central.data(), ...lotes.docs.map(lote => lote.data())].flatMap(prediosDe))].sort();
    const novo = { defesas:resumoDefesas(predios), indice:{ predios, lotes:lotes.docs.map(lote => lote.id).sort() } };
    const igual = (dados, alvo) => dados && Object.entries(alvo).every(([chave, valor]) => JSON.stringify(dados[chave]) === JSON.stringify(valor));
    if (igual(defesas.data(), novo.defesas) && igual(indice.data(), novo.indice)) continue;
    const lote = writeBatch(db);
    lote.set(defesas.ref, novo.defesas);
    lote.set(indice.ref, novo.indice);
    await lote.commit();
    mudaram++;
  }
  return mudaram;
}

export const salvarConvidados = (vilaId, convidados, convidadosNicks) => updateDoc(doc(db, "map_locations", vilaId), { convidados, convidadosNicks });
