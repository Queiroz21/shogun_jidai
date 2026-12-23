// Ficha ativa: uma só para o portal inteiro. Toda página pergunta aqui com qual personagem a conta está jogando,
// e a escolha no topo (montarBarraDaFicha) mostra essa mesma ficha em todas as abas.
import { auth, db, loadLinkedFichaIds } from "./oauth.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const CHAVE = "selectedFichaUID";
// Última ficha usada por conta: sobrevive ao "Sair" e ao login com outra conta no mesmo navegador.
const chaveDaConta = uid => `shogun-jidai:ficha-da-conta:${uid}`;
const ler = chave => { try { return localStorage.getItem(chave); } catch { return null; } };
const gravar = (chave, valor) => { try { localStorage.setItem(chave, valor); } catch { /* armazenamento bloqueado */ } };
const legado = ficha => ficha?.progressionStatus === "legacy_frozen";

const porConta = new Map();

async function resolver(uid) {
  const ids = await loadLinkedFichaIds(uid);
  const lidas = await Promise.all(ids.map(async id => {
    const snap = await getDoc(doc(db, "fichas", id));
    return snap.exists() ? { ...snap.data(), id } : null;
  }));
  const fichas = lidas.filter(Boolean)
    .sort((a, b) => (b.isPrimary ?? true) - (a.isPrimary ?? true) || String(a.nick).localeCompare(String(b.nick), "pt-BR"));
  const achar = id => fichas.find(ficha => ficha.id === id);
  const daConta = achar(uid);
  const lembrada = ler(chaveDaConta(uid));
  let salva = achar(ler(CHAVE));
  // O login antigo sempre marcava a ficha da conta, mesmo congelada; sem escolha registrada, isso não vale como escolha.
  if (salva && salva === daConta && legado(daConta) && !lembrada) salva = null;
  const ficha = salva || achar(lembrada)
    || (daConta && !legado(daConta) ? daConta : null) || fichas.find(item => !legado(item)) || daConta || null;
  const id = ficha?.id || uid;
  gravar(CHAVE, id);
  if (ficha) gravar(chaveDaConta(uid), id);
  return { id, ficha, fichas, ids };
}

// { id, ficha, fichas, ids }: a ficha escolhida, sempre uma das vinculadas à conta logada.
export function fichaAtiva(uid) {
  if (!porConta.has(uid)) {
    porConta.set(uid, resolver(uid).catch(error => { porConta.delete(uid); throw error; }));
  }
  return porConta.get(uid);
}

export function trocarFicha(id) {
  if (!id) return;
  gravar(CHAVE, id);
  if (auth.currentUser) gravar(chaveDaConta(auth.currentUser.uid), id);
  location.reload();
}

// O mapa grava em creatorId a conta; quem criou o lugar é a ficha dessa conta com o mesmo nick.
export function fichaCriadora(lugar, uid, fichas) {
  if ((lugar?.creatorId ?? lugar?.createdBy) !== uid) return null;
  return fichas.find(ficha => ficha.nick && ficha.nick === lugar.creatorNick)?.id ?? uid;
}

const rotulo = ficha => [ficha.nick || "Sem nome", ficha.cla, `Nível ${Number(ficha.nivel) || 1}`].filter(Boolean).join(" · ")
  + (legado(ficha) ? " · legado" : "") + (ficha.admin === true ? " · ADM" : "");

function elemento(tag, props = {}, ...filhos) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...filhos);
  return node;
}

// A escolha da ficha não ocupa uma faixa própria: fica à esquerda da linha do título ou,
// nas páginas sem essa linha (wiki, ofícios...) e no celular, dentro da linha do menu.
function posicionar(barra, menu) {
  const topo = document.getElementById("top-header");
  const esquerda = document.getElementById("header-left");
  if (!topo || !esquerda) {
    menu.querySelector(".portal-groups").prepend(barra);
    return;
  }
  topo.classList.add("com-ficha");
  // No celular a linha do título some e a ficha divide a linha do "Sair".
  const celular = matchMedia("(max-width: 640px)");
  const encaixar = () => {
    const adm = esquerda.querySelector(".header-admin-actions");
    if (celular.matches) menu.querySelector(".portal-groups").prepend(barra);
    else if (adm) adm.after(barra);
    else esquerda.prepend(barra);
  };
  // Texto só decorativo ("Mundo Ninja") dá lugar à ficha; XP e pontos continuam.
  esquerda.querySelectorAll("p").forEach(texto => { if (!texto.querySelector("[id]")) texto.remove(); });
  encaixar();
  celular.addEventListener("change", encaixar);
}

export function montarBarraDaFicha(menu) {
  const barra = elemento("div", { className:"portal-ficha" });
  barra.setAttribute("role", "status");
  posicionar(barra, menu);
  const mostrar = (estado, ...filhos) => { barra.dataset.estado = estado; barra.replaceChildren(...filhos); };
  mostrar("carregando", elemento("span", { textContent:"Verificando a ficha…" }));

  let sessao = null;
  let atual = null;
  let mexeu = false;
  document.addEventListener("input", event => { if (!barra.contains(event.target)) mexeu = true; }, true);

  onAuthStateChanged(auth, async user => {
    // Outra aba entrou com outra conta: a página inteira ainda é da conta anterior.
    if (user && sessao && user.uid !== sessao) { location.reload(); return; }
    sessao = user?.uid ?? null;
    atual = null;
    if (!user) {
      mostrar("fora", elemento("strong", { textContent:"Você não está logado" }),
        elemento("span", { textContent:"Nenhuma ficha ativa." }),
        elemento("a", { href:"login.html", textContent:"Entrar" }),
        elemento("a", { href:"cadastro.html", textContent:"Criar ficha" }));
      return;
    }
    try {
      const ativa = await fichaAtiva(user.uid);
      if (sessao !== user.uid) return;
      atual = ativa.id;
      if (!ativa.ficha) {
        mostrar("fora", elemento("strong", { textContent:"Esta conta ainda não tem ficha" }),
          elemento("a", { href:"cadastro.html?mode=additional", textContent:"Criar ficha" }));
        return;
      }
      const titulo = elemento("span", { textContent:"Jogando como" });
      if (ativa.fichas.length < 2) {
        mostrar("dentro", titulo, elemento("strong", { textContent:rotulo(ativa.ficha) }));
        return;
      }
      const escolha = elemento("select", { title:"Trocar de ficha" },
        ...ativa.fichas.map(ficha => new Option(rotulo(ficha), ficha.id, false, ficha.id === ativa.id)));
      escolha.setAttribute("aria-label", "Ficha ativa. Escolha outra para trocar em todas as páginas.");
      escolha.addEventListener("change", () => trocarFicha(escolha.value));
      mostrar("dentro", titulo, escolha);
    } catch (error) {
      console.warn("Ficha ativa indisponível.", error);
      if (sessao === user.uid) mostrar("fora", elemento("strong", { textContent:"Não foi possível carregar a ficha ativa" }),
        elemento("span", { textContent:"Recarregue a página." }));
    }
  });

  // Troca feita em outra aba vale aqui também. Com texto ou desenho em andamento, avisa em vez de recarregar.
  window.addEventListener("storage", event => {
    if (event.key !== CHAVE || !event.newValue || !atual || event.newValue === atual) return;
    if (!mexeu && !document.querySelector("#region-editor:not([hidden])")) { location.reload(); return; }
    if (barra.querySelector(".portal-ficha-aviso")) return;
    const atualizar = elemento("button", { type:"button", textContent:"Atualizar esta aba" });
    atualizar.addEventListener("click", () => location.reload());
    barra.append(elemento("span", { className:"portal-ficha-aviso", textContent:"A ficha foi trocada em outra aba. " }, atualizar));
  });
}
