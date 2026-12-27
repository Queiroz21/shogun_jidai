// Aba "Contratos do submundo" da ADM: julga os contratos que o cliente contestou.
import { observeSession } from "./oauth.js";
import { ACUSACOES, CLAUSULAS } from "./fama-regras.js?v=1";
import { emJulgamento, encerrar, semProva } from "./contratos.js?v=1";
import { ryous } from "./economia-exploracao.js?v=caixas1";

const byId = id => document.getElementById(id);
const el = (tag, textContent = "") => Object.assign(document.createElement(tag), { textContent });
let autor = null;

const FINS = [
  ["Cumpriu: pagar o ninja", contrato => encerrar(contrato.id, "cumprido", { autor })],
  ["Não cumpriu: quebrado", contrato => encerrar(contrato.id, "quebrado", { autor })],
  ["Foi traição", contrato => encerrar(contrato.id, "traido", { autor })],
  ["Cancelar sem culpa", contrato => encerrar(contrato.id, "cancelado", { autor })],
  ["Sem prova: segue valendo", semProva]
];
function cartao(contrato) {
  const { titulo, rank, premio, resumo, clausulas, acusacao, motivo, cena, ninjaNick, sigilo } = contrato;
  const caixa = el("article");
  caixa.style.cssText = "border:1px solid #4af; border-radius:8px; padding:14px; margin-bottom:12px; overflow-wrap:anywhere;";
  caixa.append(el("h3", `${titulo} (rank ${rank}, ${ryous(premio)})`), el("p", `Cliente: ${sigilo.clienteNick}. Ninja: ${ninjaNick}.`), el("p", `Serviço: ${resumo}`));
  if (sigilo.instrucoes) caixa.append(el("p", `Instruções secretas: ${sigilo.instrucoes}`));
  caixa.append(el("p", `Marcado como traição: ${clausulas.length ? clausulas.map(id => CLAUSULAS[id].nome).join("; ") : "nada"}.`),
    el("p", `Acusação: ${ACUSACOES[acusacao]}.`), el("p", `Cliente diz: ${motivo}`));
  if (cena) caixa.append(Object.assign(el("a", "Ver a cena da entrega"), { href:cena, style:"color:#8cf", target:"_blank", rel:"noopener noreferrer" }));
  const acoes = el("div");
  acoes.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;";
  for (const [texto, decidir] of FINS) {
    // Só é traição o que o cliente marcou no contrato.
    if (texto === "Foi traição" && !clausulas.includes(acusacao)) continue;
    const botao = Object.assign(el("button", texto), { type:"button", className:"btn-submit" });
    botao.addEventListener("click", async () => {
      if (!confirm(`${texto}?`)) return;
      acoes.querySelectorAll("button").forEach(outro => { outro.disabled = true; });
      try {
        await decidir(contrato);
        byId("julgamentos-status").textContent = `“${titulo}” decidido: ${texto}.`;
      } catch (error) {
        byId("julgamentos-status").textContent = error instanceof RangeError ? error.message : "Não foi possível gravar a decisão.";
        console.error(error);
      }
      await listar();
    });
    acoes.append(botao);
  }
  caixa.append(acoes);
  return caixa;
}
async function listar() {
  const contratos = await emJulgamento();
  byId("contratos-count").textContent = `(${contratos.length})`;
  byId("julgamentos").replaceChildren(...(contratos.length ? contratos.map(cartao) : [el("p", "Nenhum contrato para julgar.")]));
}
// Os contestados já entram ao abrir o painel, para o número aparecer na aba.
observeSession(user => {
  autor = user?.uid ?? null;
  if (autor) listar().catch(error => {
    byId("julgamentos").replaceChildren();
    byId("julgamentos-status").textContent = "Não foi possível carregar os contratos. Atualize a página.";
    console.error(error);
  });
});
