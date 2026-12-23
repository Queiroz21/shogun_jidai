// invocacoes.js — liga a Árvore de Invocações à ficha (Firebase).
import { auth, db, requireAuth } from "./oauth.js";
import { fichaAtiva } from "./ficha-ativa.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { montarArvore } from "./invocacoes-arvore.js?v=lideres1";

requireAuth();

const $ = id => document.getElementById(id);
const erro = msg => { $("inv-familias").innerHTML = ""; const p = document.createElement("p"); p.className = "inv-aviso"; p.textContent = msg; $("inv-familias").append(p); };

onAuthStateChanged(auth, async user => {
  if (!user) return;
  try {
    const { id: fichaId } = await fichaAtiva(user.uid);
    const [snap, resp] = await Promise.all([
      getDoc(doc(db, "fichas", fichaId)),
      fetch("data/invocacoes.json?v=lideres1")
    ]);
    if (!snap.exists()) throw new Error("A ficha selecionada não foi encontrada.");
    if (!resp.ok) throw new Error("Catálogo de invocações indisponível.");
    const catalogo = await resp.json();
    montarArvore({ catalogo, ficha: snap.data(), abas: $("inv-abas"), familias: $("inv-familias"), pergaminho: $("inv-pergaminho"), contador: $("inv-contador") });
  } catch (e) {
    erro(`Não foi possível abrir a árvore de invocações: ${e.message}`);
  }
});
