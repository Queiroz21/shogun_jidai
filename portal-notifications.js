import { auth, db } from "./oauth.js";
import { fichaAtiva } from "./ficha-ativa.js";
import { movimentosDaVila, roubosDoLider, temAlarme, vilasDaFicha } from "./ap.js?v=revisao1";
import { avisosDaVila, nomeDoEspiao, temSensor } from "./espionagem.js?v=revisao1";
import { avisosDosContratos } from "./contratos-avisos.js?v=1";
import { avisosDaAgiotagem } from "./agiotagem-avisos.js?v=1";
import { avisosDosTerritorios } from "./territorios-avisos.js?v=revisao1";
import { ehPresente, mostrarPresente, presenteLiberado } from "./natal.js?v=natal3";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, Timestamp, updateDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// v2: reapresenta uma vez os avisos que ficavam escondidos ou não apareciam.
const seenKey = uid => `shogun-jidai:avisos-vistos-v2:${uid}`;
let stopListening = [];
let sessionUid = "";
const style = document.createElement("style");
style.textContent = `.portal-notice-dialog{width:min(460px,calc(100% - 32px));max-width:none;padding:0;border:0;background:transparent}.portal-notice-dialog::backdrop{background:rgba(3,4,12,.74)}.portal-notice-card{box-sizing:border-box;width:100%;max-height:min(80vh,620px);display:flex;flex-direction:column;padding:24px;border:1px solid #c99075;border-radius:15px;background:linear-gradient(155deg,#261522,#10182e);color:#fff4ed;box-shadow:0 20px 70px #000b;font-family:Arial,sans-serif}.portal-notice-card h2{margin:0 0 14px;color:#ffd49e;font-size:22px}.portal-notice-list{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:8px;scrollbar-width:thin;scrollbar-color:#c99075 transparent}.portal-notice-list:focus-visible{outline:2px solid #ffd49e;outline-offset:2px}.portal-notice-entry{padding:12px 0;border-top:1px solid #ffffff29}.portal-notice-entry strong{display:block;margin-bottom:5px;color:#ffe4bd}.portal-notice-entry p{margin:0;line-height:1.5}.portal-notice-link{display:inline-block;margin-top:10px;padding:9px 12px;border-radius:8px;background:#a34c3e;color:white;text-decoration:none}.portal-notice-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:16px}.portal-notice-actions button,.portal-notice-actions a{padding:9px 12px;border:1px solid #c99075;border-radius:8px;background:#392038;color:white;font:inherit;text-decoration:none;cursor:pointer}.portal-notice-actions a{background:#a34c3e}`;
document.head.append(style);

// Aviso com destino próprio: só aceita página do próprio site, como "clas.html#shirogane".
export const paginaDoAviso = link => /^[a-z0-9_-]+\.html(#[a-z0-9_/-]+)?$/i.test(link || "") ? link : "";

const quantidade = item => `${item.name || item.itemId} ×${Number(item.quantidade) || 1}`;

export function detailLines({ xpAmount, ryous, levelBefore, levelAfter, itemsAdded, itemsRemoved, invocations, treeBonus, reputacao } = {}) {
  return [
    levelAfter > levelBefore ? `Subiu de nível: ${levelBefore} para ${levelAfter}` : "",
    Number(xpAmount) ? `XP recebido: +${Number(xpAmount)}` : "",
    Number(ryous) ? `Ryous recebidos: +${Number(ryous).toLocaleString("pt-BR")}` : "",
    itemsAdded?.length ? `Itens recebidos: ${itemsAdded.map(quantidade).join(", ")}` : "",
    itemsRemoved?.length ? `Itens gastos: ${itemsRemoved.map(quantidade).join(", ")}` : "",
    invocations?.length ? `Invocações: ${invocations.map(item => `${item.name}: +${Number(item.xp) || 0} de afinidade`).join(", ")}` : "",
    treeBonus?.points ? `Bônus de árvore: +${Number(treeBonus.points)} em ${treeBonus.treeId}` : "",
    reputacao || ""
  ].filter(Boolean);
}

// Lê sempre do navegador para respeitar o que já foi visto em outra aba.
function readSeen(uid) {
  try {
    const seen = JSON.parse(localStorage.getItem(seenKey(uid)) || "[]");
    return Array.isArray(seen) ? seen : [];
  } catch { return []; }
}

// A aba Notificações do perfil acompanha os mesmos avisos da janela, inclusive os já vistos.
let ouvinte = null, publicar = () => {}, marcarVistos = () => {}, avisosAntigos = async () => [];
export function acompanharAvisos(funcao) { ouvinte = funcao; publicar(); }
const abaAberta = () => document.getElementById("profile-panel-notificacoes")?.hidden === false;
export { avisosAntigos, marcarVistos };

// Vilas da ficha e se cada uma tem alarme e sensor. Esta busca roda em toda página do site,
// por isso é feita uma vez só e vale 10 minutos neste navegador.
const PRAZO_VILAS = 10 * 60 * 1000;
const buscasDeVilas = new Map();
function vilasParaAvisos(uid, ativa) {
  const chave = `shogun-jidai:vilas-avisos:${uid}:${ativa.id}`;
  if (!buscasDeVilas.has(chave)) buscasDeVilas.set(chave, buscarVilas(chave, uid, ativa).catch(error => { buscasDeVilas.delete(chave); throw error; }));
  return buscasDeVilas.get(chave);
}
async function buscarVilas(chave, uid, ativa) {
  try {
    const { ate, vilas } = JSON.parse(localStorage.getItem(chave));
    if (ate > Date.now() && ate <= Date.now() + PRAZO_VILAS) return vilas;
  } catch { /* nada guardado */ }
  const vilas = await Promise.all([...await vilasDaFicha(uid, ativa)].map(async ([id, vila]) => {
    const [alarme, sensor] = await Promise.all([temAlarme(id), temSensor(id)]);
    return { id, nome:vila.name ?? id, lider:vila.creatorId === uid, alarme, sensor };
  }));
  try { localStorage.setItem(chave, JSON.stringify({ ate:Date.now() + PRAZO_VILAS, vilas })); } catch { /* sem espaço */ }
  return vilas;
}

// Alarme de roubo: os moradores da vila com prédio de alarme são avisados; o líder também vê quem foi.
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;
async function ouvirRoubos(uid, ativa, byFicha, render) {
  const vilas = await vilasParaAvisos(uid, ativa);
  if (sessionUid !== uid) return;
  const alarmes = new Map(vilas.map(({ id, alarme }) => [id, alarme]));
  const comAlarme = vilaId => {
    if (!alarmes.has(vilaId)) alarmes.set(vilaId, temAlarme(vilaId));
    return alarmes.get(vilaId);
  };
  const avisos = new Map();
  async function juntar(roubos) {
    for (const roubo of roubos) {
      const id = `roubo-${roubo.id}`;
      // A gravação ainda sem hora do servidor volta em seguida com a hora certa.
      if (!roubo.em || Date.now() - roubo.em.toMillis() > SETE_DIAS || avisos.get(id)?.nick) continue;
      if (!await comAlarme(roubo.vilaId)) continue;
      if (avisos.has(id) && !roubo.nick) continue;
      avisos.set(id, { id, daVila:true, nick:roubo.nick, receiverId:ativa.id, createdAt:roubo.em, title:`Alarme! Roubo em ${roubo.vilaNome}`,
        message:roubo.nick ? `${roubo.nick} roubou ${roubo.texto} do estoque e foi banido da vila. Só você, líder, recebe o nome.` : `Alguém levou ${roubo.texto} do estoque da vila.`,
        link:"estoques.html#guild-stock", linkLabel:"Ver o estoque da vila" });
    }
    byFicha.set("roubos", [...avisos.values()]);
    render();
  }
  const falha = error => console.warn("Alarme de roubo indisponível", error);
  stopListening.push(onSnapshot(roubosDoLider(uid, 5), snapshot => juntar(snapshot.docs.map(item => {
    const dados = item.data();
    return { id:item.id, vilaId:dados.vilaId, vilaNome:dados.vilaNome, nick:dados.nick, em:dados.criadoEm, texto:`${dados.unidades}× ${dados.nome}` };
  })).catch(falha), falha));
  for (const { id:vilaId, nome, lider, alarme } of vilas) {
    if (lider || !alarme) continue; // o líder já recebe o aviso completo; sem alarme ninguém é avisado
    stopListening.push(onSnapshot(movimentosDaVila(vilaId, 10), snapshot => juntar(snapshot.docs.filter(item => item.data().actor === "oculto").map(item => {
      const dados = item.data();
      return { id:item.id, vilaId, vilaNome:nome, em:dados.createdAt, texto:dados.reason.replace(/^Roubo: /, "") };
    })).catch(falha), falha));
  }
}

// Sensor: os moradores sabem que alguém vigiou a vila; o líder também vê se foi pessoa ou animal e, se o espião falhou, quem foi.
async function ouvirEspioes(uid, ativa, byFicha, render) {
  const avisos = new Map();
  const vilas = await vilasParaAvisos(uid, ativa);
  if (sessionUid !== uid) return;
  for (const { id:vilaId, nome, lider, sensor } of vilas) {
    if (!sensor) continue;
    stopListening.push(onSnapshot(avisosDaVila(vilaId), async snapshot => {
      for (const item of snapshot.docs) {
        const id = `espiao-${item.id}`, { meio, criadoEm } = item.data();
        if (!criadoEm || Date.now() - criadoEm.toMillis() > SETE_DIAS || avisos.has(id)) continue;
        const nick = lider ? await nomeDoEspiao(vilaId, item.id).catch(() => "") : "";
        avisos.set(id, { id, daVila:true, receiverId:ativa.id, createdAt:criadoEm, title:`O sensor de ${nome} disparou`,
          message:!lider ? "Algo ou alguém que não é daqui vigiou a vila."
            : nick ? `${nick} tentou espionar a vila${meio === "animal" ? " com um animal" : ""} e falhou. Só você, líder, recebe o nome.`
            : `${meio === "animal" ? "Um animal" : "Uma pessoa"} de fora vigiou a vila. Não deu para saber quem foi.`,
          link:"mapa.html", linkLabel:"Abrir o mapa" });
      }
      byFicha.set("espioes", [...avisos.values()]);
      render();
    }, error => console.warn("Avisos do sensor indisponíveis", error)));
  }
}

// Os 10 últimos avisos de cada ficha ficam um dia neste navegador: ao abrir uma página, o banco só manda os que chegaram depois.
const PRAZO_AVISOS = 24 * 60 * 60 * 1000;
const chaveAvisos = (uid, id) => `shogun-jidai:avisos:${uid}:${id}`;
function avisosGuardados(uid, id) {
  try {
    const { ate, avisos } = JSON.parse(localStorage.getItem(chaveAvisos(uid, id)));
    if (ate > Date.now() && ate <= Date.now() + PRAZO_AVISOS) {
      return { ate, avisos:avisos.map(aviso => ({ ...aviso, createdAt:new Timestamp(aviso.createdAt.seconds, aviso.createdAt.nanoseconds) })) };
    }
  } catch { /* nada guardado */ }
  return { ate:Date.now() + PRAZO_AVISOS, avisos:[] };
}
function guardarAvisos(uid, id, ate, avisos) {
  try {
    // Presente ainda fechado não fica guardado: ele pode ser aberto em outro aparelho.
    if (!avisos.length || avisos.some(aviso => !aviso.createdAt || (ehPresente(aviso) && aviso.aberto !== true))) localStorage.removeItem(chaveAvisos(uid, id));
    else localStorage.setItem(chaveAvisos(uid, id), JSON.stringify({ ate, avisos:avisos.map(aviso => ({ ...aviso, createdAt:{ seconds:aviso.createdAt.seconds, nanoseconds:aviso.createdAt.nanoseconds } })) }));
  } catch { /* sem espaço */ }
}

async function listenForNotices(user) {
  if (location.pathname.endsWith("/login.html") || location.pathname.endsWith("/cadastro.html")) return;
  const ativa = await fichaAtiva(user.uid);
  const { ids, fichas } = ativa;
  const nickOf = id => fichas.find(ficha => ficha.id === id)?.nick;
  if (sessionUid !== user.uid) return;
  const byFicha = new Map();
  const dismissed = new Set();
  let dialog = null;
  let fresh = [];

  const guardarVistos = () => {
    try { localStorage.setItem(seenKey(user.uid), JSON.stringify([...new Set([...readSeen(user.uid), ...dismissed])].slice(-300))); } catch {}
  };
  const dismiss = () => {
    fresh.forEach(notice => dismissed.add(notice.id));
    guardarVistos();
    dialog?.remove();
    dialog = null;
    publicar();
  };

  // O presente de Natal tem tela própria e vem antes dos avisos comuns. O script grava o aviso já como lido,
  // para uma aba aberta com o código antigo não mostrá-lo como aviso comum; quem controla é o campo "aberto", que vale em todos os aparelhos.
  let presenteAberto = false;
  const abrirPresente = presente => {
    presenteAberto = true;
    mostrarPresente(presente, nickOf(presente.receiverId), () => {
      dismissed.add(presente.id);
      guardarVistos();
      updateDoc(doc(db, "notifications", presente.id), { aberto:true }).catch(error => console.warn("Presente não marcado como aberto", error));
      presenteAberto = false;
      render();
    });
  };

  // O presente de Natal só entra na aba depois de aberto na tela dele.
  const naAba = notice => !ehPresente(notice) || notice.aberto === true;
  publicar = () => {
    const seen = new Set([...readSeen(user.uid), ...dismissed]);
    ouvinte?.({ avisos:[...byFicha.values()].flat().filter(naAba), varias:fichas.length > 1, nickOf,
      ehNovo:notice => notice.read !== true && !ehPresente(notice) && !seen.has(notice.id) });
  };
  marcarVistos = lista => {
    lista.forEach(id => dismissed.add(id));
    guardarVistos();
    render();
  };
  avisosAntigos = async () => (await Promise.all(ids.map(id => getDocs(query(collection(db, "notifications"), where("receiverId", "==", id), orderBy("createdAt", "desc"), limit(50))))))
    .flatMap(snapshot => snapshot.docs.map(item => ({ id:item.id, ...item.data() }))).filter(naAba);

  const render = () => {
    publicar();
    if (presenteAberto) return;
    const seen = new Set([...readSeen(user.uid), ...dismissed]);
    const novos = [...byFicha.values()].flat().filter(notice => !seen.has(notice.id));
    const presente = presenteLiberado() && novos.find(notice => ehPresente(notice) && notice.aberto !== true);
    if (presente) { dialog?.remove(); dialog = null; abrirPresente(presente); return; }
    fresh = novos.filter(notice => notice.read !== true && !ehPresente(notice))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (!fresh.length || abaAberta()) { dialog?.remove(); dialog = null; return; }

    const card = document.createElement("section");
    card.className = "portal-notice-card";
    const heading = document.createElement("h2");
    heading.textContent = fresh.length === 1 ? "Você recebeu uma notificação" : `Você recebeu ${fresh.length} notificações`;
    const lista = document.createElement("div");
    lista.className = "portal-notice-list";
    lista.tabIndex = 0;
    lista.setAttribute("role", "region");
    lista.setAttribute("aria-label", "Avisos novos");
    card.append(heading, lista);
    for (const notice of fresh) {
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
      lista.append(entry);
    }
    const actions = document.createElement("div");
    actions.className = "portal-notice-actions";
    const close = Object.assign(document.createElement("button"), { type: "button", textContent: "Entendi" });
    const link = Object.assign(document.createElement("a"), { href: "perfil.html#profile-panel-notificacoes", textContent: "Ver notificações" });
    close.addEventListener("click", dismiss);
    // Sem dar baixa nos avisos: a aba marca quais são novos ao abrir.
    link.addEventListener("click", () => { dialog?.remove(); dialog = null; });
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
  stopListening = ids.map(id => {
    const { ate, avisos:guardados } = avisosGuardados(user.uid, id);
    if (guardados.length) byFicha.set(id, guardados);
    // Inclui a hora do último guardado, porque dois avisos podem ser gravados juntos.
    const depois = guardados.length ? [where("createdAt", ">=", guardados[0].createdAt)] : [];
    return onSnapshot(
      query(collection(db, "notifications"), where("receiverId", "==", id), ...depois, orderBy("createdAt", "desc"), limit(10)),
      snapshot => {
        const avisos = new Map(guardados.map(aviso => [aviso.id, aviso]));
        for (const item of snapshot.docs) avisos.set(item.id, { id: item.id, ...item.data() });
        const ultimos = [...avisos.values()].sort((a, b) => (b.createdAt?.toMillis() ?? Infinity) - (a.createdAt?.toMillis() ?? Infinity)).slice(0, 10);
        byFicha.set(id, ultimos);
        if (!snapshot.metadata.fromCache) guardarAvisos(user.uid, id, ate, ultimos);
        render();
      },
      error => console.warn(`Avisos da ficha ${id} indisponíveis`, error)
    );
  });
  if (ativa.ficha) ouvirEspioes(user.uid, ativa, byFicha, render).catch(error => console.warn("Avisos do sensor indisponíveis", error));
  if (ativa.ficha) avisosDosContratos(ativa.id).then(avisos => {
    if (sessionUid !== user.uid) return;
    byFicha.set("contratos", avisos);
    render();
  }).catch(error => console.warn("Avisos dos contratos indisponíveis", error));
  if (ativa.ficha) avisosDaAgiotagem(ativa.id, user.uid).then(avisos => {
    if (sessionUid !== user.uid) return;
    byFicha.set("agiotagem", avisos);
    render();
  }).catch(error => console.warn("Avisos da agiotagem indisponíveis", error));
  if (ativa.ficha) avisosDosTerritorios(ativa.id).then(avisos => {
    if (sessionUid !== user.uid) return;
    byFicha.set("territorios", avisos);
    render();
  }).catch(error => console.warn("Avisos dos territórios indisponíveis", error));
  if (ativa.ficha) ouvirRoubos(user.uid, ativa, byFicha, render).catch(error => console.warn("Alarme de roubo indisponível", error));
}

onAuthStateChanged(auth, user => {
  if (user?.uid === sessionUid) return;
  stopListening.forEach(stop => stop());
  stopListening = [];
  sessionUid = user?.uid || "";
  if (user) listenForNotices(user).catch(error => console.warn("Avisos do portal indisponíveis", error));
});
