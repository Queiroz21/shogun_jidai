// invocacoes.js — liga a Árvore de Invocações à ficha (Firebase).
import { auth, db, requireAuth, loadLinkedFichaIds } from "./oauth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { montarArvore } from "./invocacoes-arvore.js?v=lideres1";

requireAuth();

const $ = id => document.getElementById(id);
const erro = msg => { $("inv-familias").innerHTML = ""; const p = document.createElement("p"); p.className = "inv-aviso"; p.textContent = msg; $("inv-familias").append(p); };

async function carregarFichas(uid, selecionada) {
  const select = $("selectFicha");
  if (!select) return;
  const ids = [...new Set(await loadLinkedFichaIds(uid))];
  const fichas = [];
  for (const id of ids) {
    const snap = await getDoc(doc(db, "fichas", id));
    if (snap.exists()) fichas.push({ id, ...snap.data() });
  }
  fichas.sort((a, b) => (b.isPrimary ?? true) - (a.isPrimary ?? true) || String(a.nick).localeCompare(String(b.nick)));
  select.replaceChildren(...fichas.map(f => {
    const o = document.createElement("option");
    o.value = f.id;
    o.textContent = `${f.nick || f.id} - ${f.cla || ""} (Lv ${f.nivel || 1})${(f.isPrimary ?? true) ? " ⭐" : ""}`;
    o.selected = f.id === selecionada;
    return o;
  }));
  select.disabled = fichas.length <= 1;
  select.addEventListener("change", e => { localStorage.setItem("selectedFichaUID", e.target.value); location.reload(); });
}

onAuthStateChanged(auth, async user => {
  if (!user) return;
  try {
    const salva = localStorage.getItem("selectedFichaUID");
    const vinculadas = await loadLinkedFichaIds(user.uid);
    const fichaId = salva && vinculadas.includes(salva) ? salva : user.uid;
    const [snap, resp] = await Promise.all([
      getDoc(doc(db, "fichas", fichaId)),
      fetch("data/invocacoes.json?v=lideres1")
    ]);
    if (!snap.exists()) throw new Error("A ficha selecionada não foi encontrada.");
    if (!resp.ok) throw new Error("Catálogo de invocações indisponível.");
    const catalogo = await resp.json();
    await carregarFichas(user.uid, fichaId);
    montarArvore({ catalogo, ficha: snap.data(), abas: $("inv-abas"), familias: $("inv-familias"), pergaminho: $("inv-pergaminho"), contador: $("inv-contador") });
  } catch (e) {
    erro(`Não foi possível abrir a árvore de invocações: ${e.message}`);
  }
});
