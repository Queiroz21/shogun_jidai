// Aba "Territórios" da ADM: lê a cena do ataque e decide o fim.
import { observeSession } from "./oauth.js";
import { carregarLugares, ataquesAbertos, decidir, FINS, lerEstado, pagarGrupo } from "./territorios.js?v=revisao1";
import { ENTRADAS, inicioDaLuta, situacao, textoDaCena, TERRITORIO } from "./territorios-regras.js?v=revisao1";
import { AP } from "./ap-regras.js?v=ap3";
import { fichasAtivas } from "./fichas-ativas.js?v=1";
import { db } from "./oauth.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const el = (tag, textContent = "") => Object.assign(document.createElement(tag), { textContent });
const plano = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
let autor = null, lugares = null, vilas = null;

const carregarVilas = () => vilas ??= getDocs(query(collection(db, "map_locations"), where("type", "==", "vila"))).then(({ docs }) => docs.map(vila => ({ id:vila.id, ...vila.data() }))
  .sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"))).catch(error => { vilas = null; throw error; });

function cartao(ataque, estado) {
  const lugar = lugares.find(({ id }) => id === ataque.territorioId), registro = estado[lugar.id], caixa = el("article");
  caixa.style.cssText = "border:1px solid #b0593f; border-radius:8px; padding:14px; margin-bottom:12px; overflow-wrap:anywhere; text-align:left;";
  caixa.append(el("h3", `${registro?.nome || lugar.nome} (rank ${lugar.rank})`),
    el("p", `Grupo: ${ataque.grupo.map(({ nick }) => nick).join(", ")}. Entrada: ${ENTRADAS[ataque.entrada].nome}. Marcado em ${ataque.criadoEm.toDate().toLocaleString("pt-BR")}.`));
  const acoes = el("div");
  acoes.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; align-items:center;";
  const rodar = (texto, fazer) => async () => {
    const botoes = [...caixa.querySelectorAll("button")]; botoes.forEach(botao => { botao.disabled = true; });
    try { await fazer(); byId("territorios-status").textContent = `${lugar.nome}: ${texto}.`; }
    catch (error) {
      byId("territorios-status").textContent = error instanceof RangeError ? error.message : "Não foi possível gravar. Se a posse já mudou, use “Terminar de pagar”.";
      console.error(error);
    }
    await listar();
  };
  const botao = (texto, fazer) => { const no = Object.assign(el("button", texto), { type:"button", className:"btn-submit" }); no.addEventListener("click", fazer); acoes.append(no); return no; };
  // Decidido, mas a internet caiu antes de todos receberem.
  if (ataque.estado !== "aberto") {
    caixa.append(el("p", `${FINS[ataque.estado]}. Falta pagar ${Object.keys(ataque.pagar).length} pessoa(s).`));
    botao("Terminar de pagar", rodar("todos receberam", () => pagarGrupo(lugar, autor)));
    caixa.append(acoes);
    return caixa;
  }
  caixa.append(ataque.cena ? Object.assign(el("a", "Ver a cena no Facebook"), { href:ataque.cena, style:"color:#8cf", target:"_blank", rel:"noopener noreferrer" }) : el("p", "O grupo ainda não guardou o link da cena."));
  if (ataque.donoId) caixa.append(el("p", `O dono, ${registro?.nick ?? "ninguém agora"}, pode montar a defesa até ${inicioDaLuta(ataque).toLocaleString("pt-BR")}.`));
  const detalhes = el("details"), texto = el("pre", textoDaCena(lugar, situacao(registro) === "tomado" ? registro : null, ataque));
  texto.style.cssText = "white-space:pre-wrap; font:inherit; color:#cfd8e6;";
  detalhes.append(el("summary", "Guardas e texto da cena"), texto);
  const dono = el("select"); dono.ariaLabel = "Quem fica com o lugar";
  dono.append(...ataque.grupo.map(({ id, nick }) => new Option(`Dono: ${nick}`, id)));
  const paraAP = el("div"); paraAP.hidden = true;
  caixa.append(detalhes, dono, acoes, paraAP);
  const decidirCom = (fim, opcoes) => rodar(FINS[fim].toLowerCase(), async () => { await decidir(lugar, fim, opcoes); await pagarGrupo(lugar, autor); });
  botao(`${FINS.tomado} (+${TERRITORIO.tomar[lugar.rank]} de Fama)`, () => { if (confirm(`Entregar ${lugar.nome} a ${dono.selectedOptions[0].text.slice(6)}?`)) decidirCom("tomado", { dono:dono.value })(); });
  botao(`${FINS.limpo} (+${AP.missao[lugar.rank]} de AP)`, async () => {
    try {
      const [todas, fichas] = await Promise.all([carregarVilas(), fichasAtivas()]);
      const escolhas = ataque.grupo.map(({ id, nick }) => {
        const linha = el("label", `AP de ${nick} em `), vila = el("select"), cla = fichas.find(ficha => ficha.id === id)?.cla;
        vila.dataset.ficha = id;
        vila.append(new Option("nenhuma vila", ""), ...todas.map(({ id:vilaId, name, cla:daVila }) => new Option(name, vilaId, false, Boolean(cla) && plano(daVila) === plano(cla))));
        linha.style.cssText = "display:block; margin:8px 0;"; linha.append(vila);
        return linha;
      });
      const confirmar = Object.assign(el("button", "Confirmar limpeza"), { type:"button", className:"btn-submit" });
      confirmar.addEventListener("click", () => decidirCom("limpo", { vilas:Object.fromEntries([...paraAP.querySelectorAll("select")].filter(({ value }) => value)
        .map(vila => [vila.dataset.ficha, { id:vila.value, nome:vila.selectedOptions[0].text }])) })());
      paraAP.replaceChildren(...escolhas, confirmar); paraAP.hidden = false;
    } catch (error) { byId("territorios-status").textContent = "Não foi possível carregar as vilas."; console.error(error); }
  });
  botao(FINS.perdido, () => { if (confirm("O grupo perdeu ou recuou?")) decidirCom("perdido", {})(); });
  botao(FINS.cancelado, () => { if (confirm("Cancelar o ataque sem efeito?")) decidirCom("cancelado", {})(); });
  return caixa;
}
async function listar() {
  const ataques = await ataquesAbertos();
  byId("territorios-count").textContent = `(${ataques.length})`;
  if (!ataques.length) return byId("territorios-ataques").replaceChildren(el("p", "Nenhum ataque para decidir."));
  lugares ??= await carregarLugares();
  const estado = await lerEstado();
  byId("territorios-ataques").replaceChildren(...ataques.map(ataque => cartao(ataque, estado)));
}
observeSession(user => {
  autor = user?.uid ?? null;
  if (autor) listar().catch(error => {
    byId("territorios-ataques").replaceChildren();
    byId("territorios-status").textContent = "Não foi possível carregar os ataques. Atualize a página.";
    console.error(error);
  });
});
