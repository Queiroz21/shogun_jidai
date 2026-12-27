// Aba "Avisos do Shogunito" da ADM: respostas que os jogadores apontaram como erradas e o histórico de perguntas.
import { auth, db, observeSession } from "./oauth.js";
import { endpoint } from "./guia-ia.js?v=historico1";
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

// ---------- Histórico de perguntas ----------
// Fica no serviço da IA, fora do Firestore: abrir a lista gasta no máximo 2 leituras, da conferência da ADM.
const filtro = document.getElementById("shogunito-historico-filtro");
const resumo = document.getElementById("shogunito-historico-resumo");
const historico = document.getElementById("shogunito-historico-lista");
const consumoDaIa = document.getElementById("shogunito-consumo");
const mais = document.getElementById("shogunito-historico-mais");
const rotulos = {
  "resposta":"Respondeu com a IA", "busca":"Respondeu com a busca comum", "fora":"Assunto fora do RPG",
  "sem-resposta":"Não achou na Wiki", "nao-achou":"Não achou na busca comum", "sem-regra":"Falta regra escrita"
};
const naoSoube = ["sem-resposta", "nao-achou", "sem-regra"];
let ultimaPergunta = null;
let pedido = 0;

// A cota é da Cloudflare e vira às 21h de Brasília (meia-noite UTC).
function textoDoConsumo({ consumo = [], pessoasHoje = 0, hoje, teto }) {
  const parte = neuronios => `${Math.round(100 * neuronios / teto)}%`;
  const data = dia => dia.split("-").reverse().slice(0, 2).join("/");
  const gastoHoje = consumo.find(({ dia }) => dia === hoje)?.neuronios ?? 0;
  const anteriores = consumo.filter(({ dia }) => dia !== hoje).map(({ dia, neuronios }) => `${data(dia)}: ${parte(neuronios)}`);
  return `Consumo da IA hoje: ${parte(gastoHoje)} do limite grátis, com ${pessoasHoje} ${pessoasHoje === 1 ? "pessoa" : "pessoas"}. Renova às 21h de Brasília. Em 100%, o chat segue com a busca comum, sem cobrança.${anteriores.length ? `\nDias anteriores: ${anteriores.join(", ")}.` : ""}`;
}

function cartaoPergunta({ quando, tipo, pergunta, resposta }) {
  const cartao = elemento("div", { className:"jutsu-bloco" },
    elemento("strong", { textContent:pergunta }),
    elemento("p", { className:"jutsu-ajuda", textContent:`${new Date(quando).toLocaleString("pt-BR")} · ${rotulos[tipo] ?? tipo}` }));
  if (naoSoube.includes(tipo)) cartao.style.borderLeft = "4px solid #ffb347";
  if (resposta) cartao.append(elemento("p", { textContent:`Shogunito respondeu: ${resposta}`, style:"white-space:pre-line" }));
  return cartao;
}

async function carregarHistorico(continuar = false) {
  const meu = ++pedido;
  mais.disabled = true;
  if (!continuar) {
    ultimaPergunta = null;
    mais.hidden = true;
    historico.replaceChildren();
    resumo.textContent = "Carregando perguntas…";
  }
  try {
    const sessao = await auth.currentUser?.getIdToken();
    if (!sessao) throw new Error("Sem sessão.");
    const parametros = new URLSearchParams({ falhas:filtro.value });
    if (continuar) parametros.set("antes", ultimaPergunta);
    const resposta = await fetch(`${endpoint}/historico?${parametros}`, { headers:{ Authorization:`Bearer ${sessao}` }, credentials:"omit", signal:AbortSignal.timeout(15000) });
    if (!resposta.ok) throw new Error(`Histórico ${resposta.status}`);
    const dados = await resposta.json();
    const { perguntas, semana } = dados;
    if (meu !== pedido) return;
    consumoDaIa.textContent = textoDoConsumo(dados);
    const soma = tipos => tipos.reduce((total, tipo) => total + (semana[tipo] ?? 0), 0);
    resumo.textContent = `Últimos 7 dias: ${soma(Object.keys(semana))} perguntas, ${soma(naoSoube)} sem resposta.`;
    historico.append(...perguntas.map(cartaoPergunta));
    if (!historico.childElementCount) historico.append(elemento("p", { textContent:"Nenhuma pergunta por aqui ainda." }));
    ultimaPergunta = perguntas.at(-1)?.id ?? ultimaPergunta;
    mais.hidden = perguntas.length < 50;
  } catch (error) {
    console.error(error);
    if (meu === pedido) resumo.textContent = "Não foi possível carregar as perguntas. Abra a aba de novo.";
  } finally {
    if (meu === pedido) mais.disabled = false;
  }
}
filtro.addEventListener("change", () => carregarHistorico());
mais.addEventListener("click", () => carregarHistorico(true));
document.querySelector('[data-tab="shogunito-avisos"]').addEventListener("click", () => carregarHistorico());

observeSession(user => {
  autor = user?.uid ?? null;
  if (autor) carregar();
});
document.querySelector('[data-tab="shogunito-avisos"]').addEventListener("click", carregar);
