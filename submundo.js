// Página do submundo: Fama da ficha, quadro de contratos, contratos aceitos e pedidos, e entrega de itens.
import { observeSession, db } from "./oauth.js";
import { fichaAtiva } from "./ficha-ativa.js";
import { itensDaBolsa, vilasDaFicha } from "./ap.js?v=ap9";
import { viradaDaSemana } from "./ap-regras.js?v=ap3";
import { missionPay, ryous } from "./economia-exploracao.js?v=caixas1";
import { ACUSACOES, CLAUSULAS, ESTADOS, FAMA, RANKS, contratoFechado, faixaFama, pagamentoAutomatico, prazoDe, proximaFaixa, valorEntrega } from "./fama-regras.js?v=1";
import { entregarAoSubmundo, entregasUsadas, historicoFama, lerFama, pontosDe } from "./fama.js?v=2";
import { aceitar, aceitos, acusar, conferir, criarContrato, encerrar, entregarContrato, pedidos, pedirCancelamento, proibemContra, quadro, tirarDaLista, trair } from "./contratos.js?v=2";
import { criarAgiotagem } from "./agiotagem-tela.js?v=1";
import { collection, doc, getDoc, getDocs, limit, query, runTransaction, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => {
  const no = Object.assign(document.createElement(tag), props);
  no.append(...filhos.filter(filho => filho != null && filho !== false && filho !== ""));
  return no;
};
const quando = data => data.toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit", timeZone:"America/Sao_Paulo" });
const sinal = valor => valor > 0 ? `+${valor}` : String(valor);

let conta = null, ativa = null, fama = null, pontos = 0, meus = [], itens = [], vez = 0;
const avisar = texto => { byId("sub-aviso").textContent = texto; };

// ---------- Janela de confirmação ----------
const dialogo = byId("sub-dialogo");
let responder = null;
byId("dialogo-form").addEventListener("submit", event => { event.preventDefault(); responder?.(true); dialogo.close(); });
byId("dialogo-nao").addEventListener("click", () => dialogo.close());
dialogo.addEventListener("close", () => { responder?.(false); responder = null; });
function perguntar(titulo, corpo, sim, perigo = false) {
  byId("dialogo-titulo").textContent = titulo;
  byId("dialogo-corpo").replaceChildren(...corpo.map(parte => typeof parte === "string" ? el("p", { textContent:parte }) : parte));
  byId("dialogo-sim").textContent = sim;
  byId("dialogo-sim").className = perigo ? "roubo-perigo" : "";
  dialogo.showModal();
  return new Promise(resolve => { responder = resolve; });
}

// Roda uma ação com o botão travado, recarrega as listas e mostra o que aconteceu.
async function agir(botao, acao) {
  if (botao.disabled) return;
  botao.disabled = true;
  try {
    const texto = await acao();
    if (texto) { await carregar(); avisar(texto); }
  } catch (error) {
    avisar(error instanceof RangeError ? error.message : "Não deu certo. Atualize a página e tente de novo.");
    console.error(error);
  } finally { botao.disabled = false; }
}

// ---------- Cartão do contrato ----------
const listaClausulas = ids => ids.length
  ? el("div", {}, el("strong", { textContent:"É traição:" }), el("ul", {}, ...ids.map(id => el("li", { textContent:CLAUSULAS[id].nome }))))
  : el("p", { textContent:"Nada foi marcado como traição." });
const botao = (texto, acao) => {
  const no = el("button", { type:"button", textContent:texto });
  no.addEventListener("click", () => agir(no, acao));
  return no;
};
function cartao(contrato, acoes, lado) {
  const { titulo, resumo, rank, premio, dias, estado, alvoNome, ninjaNick, sigilo, clausulas, cena, acusacao, cancelar, motivo } = contrato;
  const fatos = [
    ["Prêmio", ryous(premio)],
    !contratoFechado(contrato) && ["Fama", `+${FAMA.contrato[rank]}`],
    estado === "aceito" ? ["Entregar até", quando(prazoDe(contrato))] : ["Prazo", `${dias} ${dias === 1 ? "dia" : "dias"}`],
    alvoNome && ["Contra", alvoNome],
    lado === "ninja" && ["Cliente", sigilo?.vilaNome ? `${sigilo.clienteNick}, de ${sigilo.vilaNome}` : sigilo?.clienteNick],
    lado === "cliente" && ninjaNick && ["Ninja", ninjaNick],
    lado && ["Situação", ESTADOS[estado]]
  ].filter(Boolean);
  const recados = [
    estado === "entregue" && `O prêmio sai sozinho em ${quando(pagamentoAutomatico(contrato))}.`,
    ["disputa", "traido"].includes(estado) && acusacao && `Acusação: ${ACUSACOES[acusacao]}.`,
    motivo && `Motivo: ${motivo}`,
    cancelar && !contratoFechado(contrato) && (cancelar === lado ? "Você propôs cancelar. Falta o outro lado concordar." : "O outro lado propôs cancelar sem culpa para ninguém."),
    lado && contratoFechado(contrato) && fim(contrato, lado)
  ].filter(Boolean);
  const card = el("article", { className:"contrato" },
    el("header", {}, el("h3", { textContent:titulo }), el("span", { textContent:`Rank ${rank}` })),
    el("p", { textContent:resumo }),
    lado && sigilo?.instrucoes ? el("p", {}, el("strong", { textContent:"Instruções secretas: " }), sigilo.instrucoes) : null,
    el("dl", {}, ...fatos.flatMap(([nome, valor]) => [el("dt", { textContent:nome }), el("dd", { textContent:valor })])),
    listaClausulas(clausulas),
    cena ? el("p", {}, el("a", { href:cena, target:"_blank", rel:"noopener noreferrer", textContent:"Ver a cena da entrega" })) : null,
    ...recados.map(textContent => el("p", { textContent })),
    acoes.length ? el("div", { className:"acoes" }, ...acoes) : null);
  card.dataset.estado = estado;
  card.dataset.contrato = contrato.id;
  return card;
}
const fim = ({ estado, premio }, lado) => estado === "cumprido"
  ? (lado === "ninja" ? `Você recebeu ${ryous(premio)}.` : "O prêmio foi para o ninja.")
  : (lado === "cliente" ? `Seus ${ryous(premio)} voltaram para a ficha.` : "O prêmio voltou para o cliente.");

// ---------- O que cada lado pode fazer ----------
const sair = (contrato, lado) => botao("Tirar da lista", async () => { await tirarDaLista(contrato.id, lado); return "Contrato tirado da lista."; });
function cancelamento(contrato, lado) {
  if (contrato.cancelar && contrato.cancelar !== lado) return botao("Concordar em cancelar", async () => {
    if (!await perguntar("Cancelar o contrato?", ["O prêmio volta para o cliente e ninguém perde Fama."], "Cancelar o contrato")) return "";
    await encerrar(contrato.id, "cancelado", { autor:conta });
    return "Contrato cancelado, sem culpa para ninguém.";
  });
  return contrato.cancelar ? botao("Desistir de cancelar", async () => { await pedirCancelamento(contrato.id, ""); return "O contrato segue."; })
    : botao("Propor cancelamento", async () => { await pedirCancelamento(contrato.id, lado); return "Proposta enviada. O contrato só acaba se o outro lado concordar."; });
}
function acoesDoNinja(contrato) {
  const { id, estado, rank } = contrato;
  if (contratoFechado(contrato)) return [sair(contrato, "ninja")];
  if (estado === "aceito") return [
    botao("Entregar", async () => {
      const cena = el("input", { type:"url", required:true, maxLength:500, pattern:"https://\\S+", placeholder:"https://…", autocomplete:"off" });
      if (!await perguntar("Entregar o contrato", ["Mande o link da cena em que você cumpriu o combinado. O cliente confere e solta o prêmio.", el("label", {}, "Link da cena", cena)], "Entregar")) return "";
      await entregarContrato(id, cena.value.trim());
      return `Entregue. Se o cliente não responder em ${FAMA.diasParaPagar} dias, o prêmio sai sozinho.`;
    }),
    cancelamento(contrato, "ninja"),
    botao("Desistir", async () => {
      if (!await perguntar("Quebrar o contrato?", [`Desistir é quebrar o contrato: você perde ${FAMA.contrato[rank]} de Fama e o prêmio volta para o cliente. Não é traição.`], "Desistir", true)) return "";
      const { valor } = await encerrar(id, "quebrado", { autor:conta });
      return `Contrato quebrado: ${valor} de Fama.`;
    })];
  return estado === "entregue" ? [cancelamento(contrato, "ninja")] : [];
}
function acoesDoCliente(contrato) {
  const { id, estado, clausulas, premio, ninjaNick } = contrato;
  if (contratoFechado(contrato)) return [sair(contrato, "cliente")];
  if (estado === "aberto") return [botao("Retirar do quadro", async () => {
    await encerrar(id, "cancelado", { autor:conta });
    return `Contrato retirado. ${ryous(premio)} voltaram para a ficha.`;
  })];
  const pagar = botao("Confirmar e pagar", async () => {
    if (!await perguntar("Soltar o prêmio?", [`${ninjaNick} recebe ${ryous(premio)} e a Fama do contrato. Não dá para desfazer.`], "Confirmar e pagar")) return "";
    const { valor } = await encerrar(id, "cumprido", { autor:conta });
    return `Prêmio entregue a ${ninjaNick}. ${valor ? `O ninja ganhou ${valor} de Fama.` : "Sem Fama desta vez: só os 2 primeiros contratos da semana com o mesmo cliente contam."}`;
  });
  if (estado === "disputa") return contrato.voltaPara === "entregue" ? [pagar] : [];
  const motivos = [...(estado === "entregue" ? ["servico"] : []), ...clausulas];
  const denunciar = motivos.length ? botao("Contestar", async () => {
    const escolha = el("select", { required:true }, ...motivos.map(motivo => new Option(ACUSACOES[motivo], motivo)));
    const prova = el("textarea", { required:true, minLength:10, maxLength:600, rows:4, placeholder:"Conte o que houve e cole o link da cena." });
    if (!await perguntar("Contestar o contrato", ["A ADM lê e decide. O prêmio fica preso até lá.", el("label", {}, "O que aconteceu", escolha), el("label", {}, "Explicação e link da cena", prova)], "Enviar para a ADM", true)) return "";
    await acusar(contrato, escolha.value, prova.value.trim());
    return "Enviado para a ADM julgar.";
  }) : null;
  return [estado === "entregue" ? pagar : null, cancelamento(contrato, "cliente"), denunciar].filter(Boolean);
}
function acoesDoQuadro(contrato, pedi) {
  if (pedi.has(contrato.id)) return [];
  const { id, rank, titulo, clausulas } = contrato, legado = ativa.ficha.progressionStatus === "legacy_frozen";
  const no = botao("Aceitar", async () => {
    const quebra = proibemContra(meus, contrato);
    const aceito = await perguntar(`Aceitar “${titulo}”?`, [
      `Você tem ${contrato.dias} ${contrato.dias === 1 ? "dia" : "dias"} para entregar. Se o prazo acabar ou você desistir, perde ${FAMA.contrato[rank]} de Fama.`,
      ...(clausulas.length ? [`Traição tira ${FAMA.traicao} de Fama e o prêmio. Vale só isto, do aceite até o pagamento:`, el("ul", {}, ...clausulas.map(clausula => el("li", { textContent:CLAUSULAS[clausula].nome })))] : ["O cliente não marcou nada como traição."]),
      ...quebra.map(antigo => el("p", {}, el("strong", { textContent:`Cuidado: aceitar este é trair o cliente de “${antigo.titulo}”. Você perde ${FAMA.traicao} de Fama e o prêmio de lá.` })))
    ], quebra.length ? "Aceitar e trair" : "Aceitar o contrato", quebra.length > 0);
    if (!aceito) return "";
    await aceitar(id, { fichaId:ativa.id, nick:ativa.ficha.nick });
    await trair(quebra, "contra", id, conta);
    return "Contrato aceito. O nome do cliente e as instruções já aparecem para você.";
  });
  const falta = pontos < FAMA.aceitar[rank];
  no.disabled = legado || falta || contrato.alvoId === ativa.id;
  if (falta) no.textContent = pontos <= FAMA.marcado ? "Marcado não aceita contratos" : `Precisa de ${FAMA.aceitar[rank]} de Fama`;
  return [no];
}

// ---------- Agiotagem ----------
const agiotagem = criarAgiotagem({ el, botao, perguntar, agir, quando,
  // Cobrar na marra é um contrato comum contra quem deve: só deixa o pedido meio escrito.
  cobrar(nick, divida) {
    byId("novo").open = true;
    byId("novo-titulo").value = `Cobrar a dívida de ${nick}`.slice(0, 80);
    byId("novo-resumo").value = `${nick} me deve ${ryous(divida)} e não pagou. Encontre e cobre em cena.`;
    alvoTipo.value = "ninja";
    byId("novo-alvo-ninja").value = nick;
    ajustarNovo();
    byId("novo-titulo").scrollIntoView({ block:"center" });
    byId("novo-titulo").focus();
  } });

// ---------- Telas ----------
const mostrar = (id, cartoes, vazio) => byId(id).replaceChildren(...(cartoes.length ? cartoes : [el("p", { textContent:vazio })]));
function mostrarFama() {
  const faixa = faixaFama(pontos), proxima = proximaFaixa(pontos);
  byId("t-fama").textContent = `Fama de ${ativa.ficha.nick}`;
  byId("fama-total").replaceChildren(el("strong", { textContent:`${pontos} · ${faixa.nome}` }));
  byId("fama-proxima").textContent = `${faixa.abre}.${proxima ? ` Faltam ${proxima.de - pontos} para ${proxima.nome}.` : ""}`;
}
function mostrarEntrega() {
  const legado = ativa.ficha.progressionStatus === "legacy_frozen", restam = legado ? 0 : FAMA.entregasPorSemana - entregasUsadas(fama);
  byId("entrega-semana").textContent = legado ? "Ficha de legado não entrega itens ao submundo."
    : `O item some da sua bolsa e rende Fama. Entregas que restam nesta semana: ${restam} de ${FAMA.entregasPorSemana}. Zera na virada de domingo para segunda, ${viradaDaSemana().toLocaleDateString("pt-BR", { day:"2-digit", month:"2-digit", timeZone:"America/Sao_Paulo" })}.`
      + (restam && !itens.length ? " Sua bolsa não tem itens com rank para entregar." : "");
  byId("entrega-form").hidden = !restam || !itens.length;
  byId("entrega-item").replaceChildren(...itens.map((item, indice) => new Option(`${item.nome} · rank ${item.rank} · tem ${item.quantidade} · ${valorEntrega(item.rank)} de Fama cada`, indice)));
  byId("entrega-quantidade").value = 1;
  previaDaEntrega();
}
function previaDaEntrega() {
  const item = itens[byId("entrega-item").value], campo = byId("entrega-quantidade");
  if (!item) return;
  campo.max = Math.min(item.quantidade, FAMA.entregasPorSemana - entregasUsadas(fama));
  byId("entrega-previa").textContent = campo.checkValidity() ? `Rende +${valorEntrega(item.rank, campo.valueAsNumber)} de Fama.` : `Escolha de 1 a ${campo.max}.`;
}
for (const id of ["entrega-item", "entrega-quantidade"]) byId(id).addEventListener("input", previaDaEntrega);
byId("entrega-form").addEventListener("submit", event => {
  event.preventDefault();
  const item = itens[byId("entrega-item").value];
  let falta = byId("entrega-quantidade").valueAsNumber;
  agir(event.submitter, async () => {
    if (!await perguntar(`Entregar ${falta}× ${item.nome}?`, [`O item some da sua bolsa e rende +${valorEntrega(item.rank, falta)} de Fama. Não dá para pegar de volta.`], "Entregar")) return "";
    let ganho = 0;
    // O mesmo item pode estar em vários registros da bolsa: cada um é uma gravação completa.
    for (const parte of item.partes) {
      const quantidade = Math.min(parte.quantidade, falta);
      if (quantidade <= 0) break;
      ganho += (await runTransaction(db, transaction => entregarAoSubmundo(transaction, { fichaId:ativa.id, item, parte, quantidade, autor:conta }))).valor;
      falta -= quantidade;
    }
    return `${item.nome} entregue ao submundo: +${ganho} de Fama.`;
  });
});

async function carregar() {
  const minha = ++vez, fichaId = ativa.id;
  let [aceitas, pedidas] = await Promise.all([aceitos(fichaId), pedidos(fichaId)]);
  // Prazos vencidos e roubos na vila do cliente se resolvem sozinhos, na visita de qualquer um dos dois.
  const [mudouNinja, mudouCliente] = [await conferir(aceitas, "ninja", conta), await conferir(pedidas, "cliente", conta)];
  if (mudouNinja || mudouCliente) [aceitas, pedidas] = await Promise.all([aceitos(fichaId), pedidos(fichaId)]);
  // Antes da ficha, da Fama e da bolsa: conferir os empréstimos pode mexer nas três.
  const emprestimos = await agiotagem.ler(conta, ativa);
  const [registro, abertos, historico, bolsa, saldo] = await Promise.all([lerFama(fichaId), quadro(), historicoFama(fichaId), itensDaBolsa(fichaId), getDoc(doc(db, "fichas", fichaId))]);
  if (minha !== vez) return;
  ativa.ficha.ryous = saldo.data().ryous ?? 0;
  fama = registro;
  pontos = pontosDe(fama, ativa.ficha);
  meus = aceitas;
  itens = bolsa.filter(({ rank }) => valorEntrega(rank));
  const pedi = new Set(pedidas.map(({ id }) => id));
  mostrarFama();
  mostrar("lista-aceitos", aceitas.map(contrato => cartao(contrato, acoesDoNinja(contrato), "ninja")), "Você não tem contratos em andamento.");
  mostrar("lista-pedidos", pedidas.map(contrato => cartao(contrato, acoesDoCliente(contrato), "cliente")), "Você não pediu nenhum contrato.");
  mostrar("lista-quadro", abertos.map(contrato => cartao(contrato, acoesDoQuadro(contrato, pedi))), "Nenhum contrato aberto agora.");
  mostrarEntrega();
  agiotagem.mostrar(emprestimos, { ativa, pontos, bolsa });
  if (emprestimos.recado) avisar(emprestimos.recado);
  const tabela = el("table", {}, el("thead", {}, el("tr", {}, ...["Data", "Fama", "Motivo"].map(textContent => el("th", { scope:"col", textContent })))),
    el("tbody", {}, ...historico.map(({ criadoEm, valor, motivo }) => el("tr", {}, ...[criadoEm ? quando(criadoEm.toDate()) : "—", sinal(valor), motivo].map(textContent => el("td", { textContent }))))));
  byId("fama-historico").replaceChildren(historico.length ? tabela : "Nenhum registro ainda.");
}

// ---------- Pedir um contrato ----------
const rankNovo = byId("novo-rank"), alvoTipo = byId("novo-alvo-tipo"), minhaVila = byId("novo-vila");
rankNovo.replaceChildren(...RANKS.map(rank => new Option(`Rank ${rank}`, rank)));
byId("novo-clausulas").append(...Object.entries(CLAUSULAS).map(([id, { nome, ajuda }]) => {
  const caixa = el("input", { type:"checkbox", value:id });
  return el("label", { className:"expedition-check" }, caixa, el("span", {}, nome, el("small", { textContent:ajuda })));
}));
const marcadas = () => [...byId("novo-clausulas").querySelectorAll("input:checked")].map(({ value }) => value);
function ajustarNovo() {
  const rank = rankNovo.value, minimo = FAMA.premioMinimo[rank], [de, ate] = missionPay[rank] ?? [];
  byId("novo-premio").min = minimo;
  byId("novo-dica").textContent = de ? `Mesmo valor das missões normais: rank ${rank} paga de ${ryous(de)} a ${ryous(ate)}. Você pode oferecer mais.` : `Prêmio mínimo do rank ${rank}: ${ryous(minimo)}.`;
  for (const tipo of ["ninja", "vila"]) {
    byId(`campo-alvo-${tipo}`).hidden = alvoTipo.value !== tipo;
    byId(`novo-alvo-${tipo}`).required = alvoTipo.value === tipo;
  }
  byId("campo-minha-vila").hidden = !marcadas().some(id => ["roubo", "contra"].includes(id));
  minhaVila.required = marcadas().includes("roubo");
}
ajustarNovo();
byId("novo-form").addEventListener("input", ajustarNovo);

const nomes = lista => lista.sort((a, b) => a[1].localeCompare(b[1], "pt-BR")).map(([id, nome]) => new Option(nome, id));
let vilasProntas = false;
byId("novo").addEventListener("toggle", async () => {
  if (!byId("novo").open || vilasProntas) return;
  vilasProntas = true;
  try {
    const vilas = await vilasDaFicha(conta, ativa);
    minhaVila.replaceChildren(new Option(vilas.size ? "Escolha a vila" : "Você não faz parte de uma vila", ""), ...nomes([...vilas].map(([id, vila]) => [id, vila.name ?? id])));
  } catch (error) { vilasProntas = false; console.error(error); }
});
let alvosProntos = false;
alvoTipo.addEventListener("change", async () => {
  if (alvoTipo.value !== "vila" || alvosProntos) return;
  alvosProntos = true;
  try {
    const { docs } = await getDocs(query(collection(db, "map_locations"), where("type", "==", "vila"), limit(100)));
    byId("novo-alvo-vila").replaceChildren(new Option("Escolha a vila", ""), ...nomes(docs.map(vila => [vila.id, vila.data().name ?? vila.id])));
  } catch (error) { alvosProntos = false; console.error(error); }
});
async function alvoEscolhido() {
  const tipo = alvoTipo.value;
  if (!tipo) return { alvoTipo:"", alvoId:"", alvoNome:"" };
  if (tipo === "vila") return { alvoTipo:tipo, alvoId:byId("novo-alvo-vila").value, alvoNome:byId("novo-alvo-vila").selectedOptions[0].text.slice(0, 120) };
  const nick = byId("novo-alvo-ninja").value.trim();
  const { docs } = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(2)));
  if (docs.length !== 1) throw new RangeError(docs.length ? `Há mais de um ninja com o nick ${nick}.` : `Nenhum ninja com o nick ${nick}. Escreva igual está na ficha.`);
  if (docs[0].id === ativa.id) throw new RangeError("O alvo não pode ser você.");
  return { alvoTipo:tipo, alvoId:docs[0].id, alvoNome:nick };
}
byId("novo-form").addEventListener("submit", event => {
  event.preventDefault();
  const texto = campo => byId(`novo-${campo}`).value.trim();
  agir(event.submitter ?? byId("novo-enviar"), async () => {
    if (texto("titulo").length < 3 || texto("resumo").length < 10) throw new RangeError("Escreva o título e o que precisa ser feito.");
    const premio = byId("novo-premio").valueAsNumber, clausulas = marcadas(), alvo = await alvoEscolhido();
    const vila = minhaVila.value && !byId("campo-minha-vila").hidden ? { id:minhaVila.value, nome:minhaVila.selectedOptions[0].text.slice(0, 120) } : null;
    if (!await perguntar("Publicar o contrato?", [`${ryous(premio)} saem da sua ficha agora e ficam presos. Se o ninja falhar ou trair, eles voltam para você.`], "Prender o prêmio")) return "";
    await criarContrato({ clienteId:ativa.id, vila, instrucoes:texto("instrucoes"), titulo:texto("titulo"), resumo:texto("resumo"), rank:rankNovo.value, premio, dias:byId("novo-dias").valueAsNumber, clausulas, ...alvo });
    byId("novo-form").reset();
    ajustarNovo();
    byId("novo").open = false;
    return "Contrato no quadro. Você vê aqui quando alguém aceitar.";
  });
});

observeSession(async user => {
  conta = user?.uid ?? null;
  ++vez;
  byId("sub-conteudo").hidden = true;
  byId("sub-login").hidden = Boolean(user);
  byId("sub-sessao").textContent = user ? "Carregando…" : "";
  if (!user) return;
  try {
    const resolvida = await fichaAtiva(user.uid);
    if (conta !== user.uid) return;
    ativa = resolvida;
    if (!ativa.ficha) { byId("sub-sessao").textContent = "Esta conta ainda não tem ficha."; return; }
    await carregar();
    byId("sub-sessao").textContent = "";
    byId("sub-conteudo").hidden = false;
    if (location.hash === "#agiotagem") byId("agiotagem").scrollIntoView();
  } catch (error) {
    byId("sub-sessao").textContent = "Não foi possível carregar o submundo. Atualize a página.";
    console.error(error);
  }
});
