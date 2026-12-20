import { auth, db } from "./oauth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

export function mountWikiPriorityRequest(article, container) {
  container.replaceChildren();
  const box = document.createElement("section");
  box.className = "wiki-priority";
  const title = document.createElement("strong");
  title.textContent = "Quer que a staff revise esta ficha primeiro?";
  const text = document.createElement("p");
  text.textContent = "Seu pedido entra uma única vez na fila administrativa e ajuda a ordenar as próximas revisões.";
  const action = document.createElement("button");
  action.type = "button";
  action.textContent = "Pedir prioridade à staff";
  action.disabled = true;
  const feedback = document.createElement("p");
  feedback.className = "wiki-priority-feedback";
  feedback.setAttribute("role", "status");
  box.append(title, text, action, feedback);
  container.append(box);

  let user = null;
  let voteRef = null;
  const unsubscribe = onAuthStateChanged(auth, async session => {
    user = session;
    if (!user) {
      action.disabled = false;
      feedback.textContent = "Entre na sua conta para enviar o pedido.";
      return;
    }
    voteRef = doc(db, "wiki_priority_votes", `${article.id}__${user.uid}`);
    try {
      const snapshot = await getDoc(voteRef);
      if (snapshot.exists()) {
        const status = snapshot.data().status;
        action.textContent = status === "completed" ? "Revisão concluída pela staff" : status === "in_progress" ? "Revisão em andamento" : "Prioridade já solicitada";
        action.disabled = true;
        feedback.textContent = "Seu pedido já está registrado.";
      } else {
        action.disabled = false;
        feedback.textContent = "";
      }
    } catch {
      action.disabled = false;
      feedback.textContent = "Não foi possível consultar seu pedido agora.";
    }
  });

  action.addEventListener("click", async () => {
    if (!user) {
      location.href = "login.html";
      return;
    }
    action.disabled = true;
    feedback.textContent = "Enviando…";
    try {
      const ficha = await getDoc(doc(db, "fichas", user.uid));
      const data = ficha.data() ?? {};
      await setDoc(voteRef, {
        articleId: article.id,
        articleName: article.name,
        category: article.category,
        requesterId: user.uid,
        requesterName: data.nick || data.nome || user.email || "Jogador",
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      action.textContent = "Prioridade já solicitada";
      feedback.textContent = "Pedido enviado para o painel da staff.";
    } catch (error) {
      console.warn("Não foi possível pedir prioridade", error);
      action.disabled = false;
      feedback.textContent = "O pedido não foi enviado. Tente novamente.";
    }
  });

  return unsubscribe;
}
