// Resumo das fichas ativas (nick, clã, ryous, conta) para listas e ranking.
// Só busca quem tem atributosBase: as fichas antigas congeladas não têm e não são lidas.
// O resumo vale 10 minutos neste navegador, para cada página aberta não ler tudo de novo.
import { db } from "./oauth.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const CHAVE = "shogun-jidai:fichas-ativas", PRAZO = 10 * 60 * 1000;

function guardadas() {
  try {
    const { ate, fichas } = JSON.parse(localStorage.getItem(CHAVE));
    return ate > Date.now() && ate <= Date.now() + PRAZO ? fichas : null;
  } catch { return null; }
}

// "precisa": ficha que tem de estar na lista. Quem acabou de criar a ficha não fica de fora pelo resumo guardado.
export async function fichasAtivas({ precisa } = {}) {
  const salvas = guardadas();
  if (salvas && (!precisa || salvas.some(({ id }) => id === precisa))) return salvas;
  const { docs } = await getDocs(query(collection(db, "fichas"), where("atributosBase.for", ">=", 0)));
  const fichas = docs.map(item => ({ id:item.id, dados:item.data() }))
    .filter(({ dados }) => dados.progressionStatus !== "legacy_frozen")
    .map(({ id, dados }) => ({ id, nick:dados.nick || "", cla:dados.cla || "", ryous:Number(dados.ryous) || 0,
      admin:dados.admin === true, linkedTo:dados.linkedTo || "" }));
  try { localStorage.setItem(CHAVE, JSON.stringify({ ate:Date.now() + PRAZO, fichas })); } catch { /* sem espaço */ }
  return fichas;
}
