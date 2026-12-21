import { auth, db, loadLinkedFichaIds } from "./oauth.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, getDocs, limit, orderBy, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const seenKey = uid => `shogun-jidai:avisos-vistos:${uid}`;
let shownFor = "";
const style = document.createElement("style");
style.textContent = `.portal-notice-backdrop{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px;background:rgba(3,4,12,.74)}.portal-notice-card{box-sizing:border-box;width:min(460px,100%);max-height:min(80vh,620px);overflow:auto;padding:24px;border:1px solid #c99075;border-radius:15px;background:linear-gradient(155deg,#261522,#10182e);color:#fff4ed;box-shadow:0 20px 70px #000b;font-family:Arial,sans-serif}.portal-notice-card h2{margin:0 0 14px;color:#ffd49e;font-size:22px}.portal-notice-entry{padding:12px 0;border-top:1px solid #ffffff29}.portal-notice-entry strong{display:block;margin-bottom:5px;color:#ffe4bd}.portal-notice-entry p{margin:0;line-height:1.5}.portal-notice-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:16px}.portal-notice-actions button,.portal-notice-actions a{padding:9px 12px;border:1px solid #c99075;border-radius:8px;background:#392038;color:white;font:inherit;text-decoration:none;cursor:pointer}.portal-notice-actions a{background:#a34c3e}`;
document.head.append(style);

async function showNewNotices(user) {
  if (shownFor === user.uid || location.pathname.endsWith("/login.html") || location.pathname.endsWith("/cadastro.html")) return;
  shownFor = user.uid;
  const ids = await loadLinkedFichaIds(user.uid);
  const batches = await Promise.all(ids.map(async id => {
    const snapshot = await getDocs(query(collection(db, "notifications"), where("receiverId", "==", id), orderBy("createdAt", "desc"), limit(10)));
    return snapshot.docs.map(doc => ({ id:doc.id, ...doc.data() }));
  }));
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(seenKey(user.uid)) || "[]"); } catch {}
  if (!Array.isArray(seen)) seen = [];
  const fresh = batches.flat().filter(notice => notice.read !== true && !seen.includes(notice.id))
    .sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  if (!fresh.length) return;
  const backdrop = document.createElement("div");
  backdrop.className = "portal-notice-backdrop";
  const card = document.createElement("section");
  card.className = "portal-notice-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "Novas notificações");
  const heading = document.createElement("h2");
  heading.textContent = fresh.length === 1 ? "Você recebeu uma notificação" : `Você recebeu ${fresh.length} notificações`;
  card.append(heading);
  for (const notice of fresh.slice(0, 3)) {
    const entry = document.createElement("div");
    entry.className = "portal-notice-entry";
    const title = document.createElement("strong");
    title.textContent = notice.title || "Ficha atualizada";
    const message = document.createElement("p");
    message.textContent = notice.message || "Confira sua ficha.";
    entry.append(title, message);
    card.append(entry);
  }
  if (fresh.length > 3) {
    const more = document.createElement("p");
    more.textContent = `E mais ${fresh.length - 3} aviso(s) em Solicitar XP.`;
    card.append(more);
  }
  const actions = document.createElement("div");
  actions.className = "portal-notice-actions";
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Entendi";
  const link = document.createElement("a");
  link.href = "solicitar_xp.html";
  link.textContent = "Ver notificações";
  const dismiss = () => {
    try { localStorage.setItem(seenKey(user.uid), JSON.stringify([...new Set([...seen, ...fresh.map(notice => notice.id)])].slice(-100))); } catch {}
    backdrop.remove();
  };
  close.addEventListener("click", dismiss);
  link.addEventListener("click", () => {
    if (ids.includes(fresh[0].receiverId)) {
      try { localStorage.setItem("selectedFichaUID", fresh[0].receiverId); } catch {}
    }
    dismiss();
  });
  backdrop.addEventListener("click", event => { if (event.target === backdrop) dismiss(); });
  actions.append(close, link);
  card.append(actions);
  backdrop.append(card);
  document.body.append(backdrop);
  close.focus();
}

onAuthStateChanged(auth, user => {
  if (user) showNewNotices(user).catch(error => console.warn("Avisos do portal indisponíveis", error));
  else shownFor = "";
});
