// Aba "Avisos do Shogunito" da ADM: respostas que os jogadores apontaram como erradas.
import { db, observeSession } from "./oauth.js";
import { collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const lista = document.getElementById("shogunito-avisos-lista");
const contador = document.getElementById("shogunito-avisos-count");
const nicks = new Map();
let autor = null;

const elemento = (tag, props = {}, ...filhos) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...filhos);
  return node;
};
const nickDe = async id => {
  if (!nicks.has(id)) nicks.set(id, getDoc(doc(db, "fichas", id)).then(ficha => ficha.data()?.nick ?? "Sem nome", () => "Sem nome"));
  return nicks.get(id);
};

function botao(texto, id, status) {
  const acao = elemento("button", { type:"button", textContent:texto });
  acao.addEventListener("click", async () => {
    acao.disabled = true;
    try {
      await updateDoc(doc(db, "shogunito_avisos", id), { status, avaliadoPor:autor, avaliadoEm:serverTimestamp() });
      await carregar();
    } catch (error) {
      console.error(error);
      acao.disabled = false;
      acao.textContent = "Não foi possível salvar. Tentar de novo";
    }
  });
  return acao;
}

async function cartao(aviso) {
  const quando = aviso.criadoEm?.toDate?.().toLocaleString("pt-BR") ?? "";
  const acoes = aviso.status === "pendente"
    ? [botao("O Shogunito errou", aviso.id, "confirmado"), botao("A resposta estava certa", aviso.id, "recusado")]
    : [botao("Já foi corrigido", aviso.id, "corrigido")];
  return elemento("div", { className:"jutsu-bloco" },
    elemento("strong", { textContent:aviso.pergunta }),
    elemento("p", { className:"jutsu-ajuda", textContent:`${await nickDe(aviso.fichaId)} · ${quando} · ${aviso.origem === "ia" ? "Resposta da IA" : "Resposta da busca"}` }),
    elemento("p", { textContent:`Shogunito respondeu: ${aviso.resposta}`, style:"white-space:pre-line" }),
    elemento("p", { textContent:aviso.comentario ? `O jogador disse: ${aviso.comentario}` : "O jogador não explicou o erro." }),
    elemento("div", { className:"jutsu-acoes" }, ...acoes));
}

async function carregar() {
  try {
    const abertos = await getDocs(query(collection(db, "shogunito_avisos"), where("status", "in", ["pendente", "confirmado"])));
    const avisos = abertos.docs.map(aviso => ({ ...aviso.data(), id:aviso.id }))
      .sort((a, b) => (b.criadoEm?.toMillis?.() ?? 0) - (a.criadoEm?.toMillis?.() ?? 0));
    const pendentes = avisos.filter(aviso => aviso.status === "pendente");
    const confirmados = avisos.filter(aviso => aviso.status === "confirmado");
    contador.textContent = `(${pendentes.length})`;
    const cartoes = async grupo => Promise.all(grupo.map(cartao));
    lista.replaceChildren(
      elemento("h3", { textContent:"Para validar" }),
      ...(pendentes.length ? await cartoes(pendentes) : [elemento("p", { textContent:"Nenhum aviso pendente." })]),
      ...(confirmados.length ? [elemento("h3", { textContent:"Erros confirmados, falta corrigir" }), ...await cartoes(confirmados)] : []));
  } catch (error) {
    console.error(error);
    lista.replaceChildren(elemento("p", { textContent:"Não foi possível carregar os avisos. Abra a aba de novo." }));
  }
}

observeSession(user => {
  autor = user?.uid ?? null;
  if (autor) carregar();
});
document.querySelector('[data-tab="shogunito-avisos"]').addEventListener("click", carregar);
