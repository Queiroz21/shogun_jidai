// Aba Notificações do perfil: os avisos de todas as fichas da conta, com data, detalhes e o que ainda não foi visto.
import { acompanharAvisos, avisosAntigos, detailLines, marcarVistos, paginaDoAviso } from "./portal-notifications.js?v=territorios2";

const el = (tag, texto = "", classe = "") => Object.assign(document.createElement(tag), { textContent:texto, className:classe });
const POR_VEZ = 20;

export function setupNotificacoes() {
  const painel = document.getElementById("profile-panel-notificacoes");
  const lista = document.getElementById("perfil-avisos"), contador = document.getElementById("perfil-avisos-novos"), mais = document.getElementById("perfil-avisos-mais");
  const filtro = document.getElementById("perfil-avisos-filtro");
  const todos = new Map(), novosNestaVisita = new Set();
  let estado = null, mostrar = POR_VEZ, buscou = false;

  const aberta = () => !painel.hidden;
  function linha(aviso) {
    const novo = novosNestaVisita.has(aviso.id);
    const item = el("li", "", novo ? "aviso-item aviso-novo" : "aviso-item");
    const topo = el("div", "", "aviso-topo");
    topo.append(el("strong", aviso.title || "Ficha atualizada"));
    if (novo) topo.append(el("span", "Novo", "aviso-selo"));
    const data = aviso.createdAt?.toDate?.();
    const quando = data ? data.toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit" }) : "";
    item.append(topo, el("small", [quando, estado.varias ? estado.nickOf(aviso.receiverId) : ""].filter(Boolean).join(" · ")), el("p", aviso.message || "Confira sua ficha."));
    const detalhes = detailLines(aviso.details || {});
    if (detalhes.length) {
      const ul = el("ul", "", "aviso-detalhes");
      ul.append(...detalhes.map(texto => el("li", texto)));
      item.append(ul);
    }
    const pagina = paginaDoAviso(aviso.link);
    if (pagina) item.append(Object.assign(el("a", aviso.linkLabel || "Conferir", "profile-action"), { href:pagina }));
    return item;
  }
  function desenhar() {
    if (!estado) return;
    const naoVistos = [...todos.values()].filter(aviso => !aviso.antigo && estado.ehNovo(aviso));
    if (aberta() && naoVistos.length) {
      naoVistos.forEach(aviso => novosNestaVisita.add(aviso.id));
      marcarVistos(naoVistos.map(aviso => aviso.id));   // chama desenhar de novo, já sem não vistos
      return;
    }
    contador.hidden = !naoVistos.length;
    contador.textContent = naoVistos.length > 99 ? "99+" : naoVistos.length;
    contador.setAttribute("aria-label", `${naoVistos.length} não vistas`);
    if (!aberta()) return;
    const escolhidos = [...todos.values()].filter(aviso => filtro.value !== "vila" || aviso.daVila)
      .filter(aviso => filtro.value !== "ficha" || !aviso.daVila)
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    lista.replaceChildren(...(escolhidos.length ? escolhidos.slice(0, mostrar).map(linha) : [el("li", "Nenhuma notificação por aqui.", "aviso-vazio")]));
    mais.hidden = escolhidos.length <= mostrar;
  }
  async function abrir() {
    desenhar();
    if (buscou || !estado) return;
    buscou = true;
    // Os avisos ao vivo trazem só os últimos 10 de cada ficha; os mais antigos vêm uma vez, ao abrir a aba.
    const antigos = await avisosAntigos().catch(error => { buscou = false; console.warn("Avisos antigos indisponíveis", error); return []; });
    for (const aviso of antigos) if (!todos.has(aviso.id)) todos.set(aviso.id, { ...aviso, antigo:true });
    desenhar();
  }
  new MutationObserver(() => { if (aberta()) abrir(); else novosNestaVisita.clear(); }).observe(painel, { attributes:true, attributeFilter:["hidden"] });
  filtro.addEventListener("change", () => { mostrar = POR_VEZ; desenhar(); });
  mais.addEventListener("click", () => { mostrar += POR_VEZ; desenhar(); });
  acompanharAvisos(novo => {
    estado = novo;
    for (const aviso of novo.avisos) todos.set(aviso.id, aviso);
    if (aberta()) abrir(); else desenhar();
  });
}
