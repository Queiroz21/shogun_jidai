import { auth, db } from "./oauth.js";
import { fichaAtiva } from "./ficha-ativa.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, limit, onSnapshot, orderBy, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// v2: reapresenta uma vez os avisos que ficavam escondidos ou não apareciam.
const seenKey = uid => `shogun-jidai:avisos-vistos-v2:${uid}`;
let stopListening = [];
let sessionUid = "";
const style = document.createElement("style");
style.textContent = `.portal-notice-dialog{width:min(460px,calc(100% - 32px));max-width:none;padding:0;border:0;background:transparent}.portal-notice-dialog::backdrop{background:rgba(3,4,12,.74)}.portal-notice-card{box-sizing:border-box;width:100%;max-height:min(80vh,620px);overflow:auto;padding:24px;border:1px solid #c99075;border-radius:15px;background:linear-gradient(155deg,#261522,#10182e);color:#fff4ed;box-shadow:0 20px 70px #000b;font-family:Arial,sans-serif}.portal-notice-card h2{margin:0 0 14px;color:#ffd49e;font-size:22px}.portal-notice-entry{padding:12px 0;border-top:1px solid #ffffff29}.portal-notice-entry strong{display:block;margin-bottom:5px;color:#ffe4bd}.portal-notice-entry p{margin:0;line-height:1.5}.portal-notice-link{display:inline-block;margin-top:10px;padding:9px 12px;border-radius:8px;background:#a34c3e;color:white;text-decoration:none}.portal-notice-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:16px}.portal-notice-actions button,.portal-notice-actions a{padding:9px 12px;border:1px solid #c99075;border-radius:8px;background:#392038;color:white;font:inherit;text-decoration:none;cursor:pointer}.portal-notice-actions a{background:#a34c3e}`;
document.head.append(style);

// Aviso com destino próprio: só aceita página do próprio site, como "clas.html#shirogane".
const paginaDoAviso = link => /^[a-z0-9_-]+\.html(#[a-z0-9_/-]+)?$/i.test(link || "") ? link : "";

const quantidade = item => `${item.name || item.itemId} ×${Number(item.quantidade) || 1}`;

function detailLines({ xpAmount, ryous, levelBefore, levelAfter, itemsAdded, itemsRemoved } = {}) {
  return [
    levelAfter > levelBefore ? `Subiu de nível: ${levelBefore} para ${levelAfter}` : "",
    Number(xpAmount) ? `XP recebido: +${Number(xpAmount)}` : "",
    Number(ryous) ? `Ryous recebidos: +${Number(ryous).toLocaleString("pt-BR")}` : "",
    itemsAdded?.length ? `Itens recebidos: ${itemsAdded.map(quantidade).join(", ")}` : "",
    itemsRemoved?.length ? `Itens gastos: ${itemsRemoved.map(quantidade).join(", ")}` : ""
  ].filter(Boolean);
}

// Lê sempre do navegador para respeitar o que já foi visto em outra aba.
function readSeen(uid) {
  try {
    const seen = JSON.parse(localStorage.getItem(seenKey(uid)) || "[]");
    return Array.isArray(seen) ? seen : [];
  } catch { return []; }
}

async function listenForNotices(user) {
  if (location.pathname.endsWith("/login.html") || location.pathname.endsWith("/cadastro.html")) return;
  const { ids, fichas } = await fichaAtiva(user.uid);
  const nickOf = id => fichas.find(ficha => ficha.id === id)?.nick;
  if (sessionUid !== user.uid) return;
  const byFicha = new Map();
  const dismissed = new Set();
  let dialog = null;
  let fresh = [];

  const dismiss = () => {
    fresh.forEach(notice => dismissed.add(notice.id));
    try { localStorage.setItem(seenKey(user.uid), JSON.stringify([...new Set([...readSeen(user.uid), ...dismissed])].slice(-300))); } catch {}
    dialog?.remove();
    dialog = null;
  };

  const render = () => {
    const seen = new Set([...readSeen(user.uid), ...dismissed]);
    fresh = [...byFicha.values()].flat().filter(notice => notice.read !== true && !seen.has(notice.id))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (!fresh.length) { dialog?.remove(); dialog = null; return; }

    const card = document.createElement("section");
    card.className = "portal-notice-card";
    const heading = document.createElement("h2");
    heading.textContent = fresh.length === 1 ? "Você recebeu uma notificação" : `Você recebeu ${fresh.length} notificações`;
    card.append(heading);
    for (const notice of fresh.slice(0, 3)) {
      const entry = document.createElement("div");
      entry.className = "portal-notice-entry";
      const title = document.createElement("strong");
      title.textContent = [fichas.length > 1 ? nickOf(notice.receiverId) : "", notice.title || "Ficha atualizada"].filter(Boolean).join(" · ");
      const message = document.createElement("p");
      message.textContent = notice.message || "Confira sua ficha.";
      entry.append(title, message);
      for (const line of detailLines(notice.details || {})) {
        entry.append(Object.assign(document.createElement("p"), { textContent: line }));
      }
      const pagina = paginaDoAviso(notice.link);
      if (pagina) {
        const ir = Object.assign(document.createElement("a"), { href: pagina, textContent: notice.linkLabel || "Clique aqui para conferir" });
        ir.className = "portal-notice-link";
        ir.addEventListener("click", dismiss);
        entry.append(ir);
      }
      card.append(entry);
    }
    if (fresh.length > 3) {
      const more = document.createElement("p");
      more.textContent = `E mais ${fresh.length - 3} aviso(s) em Solicitar XP.`;
      card.append(more);
    }
    const actions = document.createElement("div");
    actions.className = "portal-notice-actions";
    const close = Object.assign(document.createElement("button"), { type: "button", textContent: "Entendi" });
    const link = Object.assign(document.createElement("a"), { href: "solicitar_xp.html", textContent: "Ver notificações" });
    close.addEventListener("click", dismiss);
    link.addEventListener("click", () => {
      try { localStorage.setItem("selectedFichaUID", fresh[0].receiverId); } catch {}
      dismiss();
    });
    actions.append(close, link);
    card.append(actions);

    if (!dialog) {
      // <dialog> modal fica acima de qualquer outro pop-up já aberto, como o de subida de nível.
      dialog = document.createElement("dialog");
      dialog.className = "portal-notice-dialog";
      dialog.setAttribute("aria-label", "Novas notificações");
      dialog.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
      document.body.append(dialog);
      dialog.append(card);
      dialog.showModal();
    } else dialog.replaceChildren(card);
    close.focus();
  };

  // Escuta ao vivo: o aviso aparece mesmo com a página já aberta. Falha em uma ficha não cala as outras.
  stopListening = ids.map(id => onSnapshot(
    query(collection(db, "notifications"), where("receiverId", "==", id), orderBy("createdAt", "desc"), limit(10)),
    snapshot => {
      byFicha.set(id, snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      render();
    },
    error => console.warn(`Avisos da ficha ${id} indisponíveis`, error)
  ));
}

onAuthStateChanged(auth, user => {
  if (user?.uid === sessionUid) return;
  stopListening.forEach(stop => stop());
  stopListening = [];
  sessionUid = user?.uid || "";
  if (user) listenForNotices(user).catch(error => console.warn("Avisos do portal indisponíveis", error));
});
