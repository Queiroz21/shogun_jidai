// Armadilhas no painel da ADM: a fila para aprovar e a caixa dentro da avaliação da cena.
import { db, auth } from "./oauth.js";
import { addDoc, collection, doc, getDocs, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { LIMITES, armadilhasPendentes, carregarItens, dadosDaArmadilha, dobrar, el, linkValido, nivelDaSkill, textoDosItens } from "./armadilhas.js?v=revisao1";

const LINK = { link:"perfil.html#profile-panel-armadilhas", linkLabel:"Ver minhas armadilhas" };
const aviso = (armadilha, title, message) => ({ receiverId:armadilha.fichaId, type:"armadilha", title, message, details:{}, ...LINK, read:false, createdAt:serverTimestamp() });

function campoDano(armadilha) {
  const rotulo = el("label", "Dano aprovado ", "armadilha-dano"), campo = el("input");
  Object.assign(campo, { value:armadilha.dano, inputMode:"numeric", maxLength:3, autocomplete:"off" });
  rotulo.append(campo);
  return { rotulo, valor:() => {
    const dano = Number(campo.value);
    if (campo.value.trim() === "" || !Number.isInteger(dano) || dano < 0 || dano > LIMITES.dano) throw new RangeError(`O dano de “${armadilha.nome}” vai de 0 a ${LIMITES.dano}.`);
    return dano;
  } };
}
// O que a ADM precisa conferir: a skill na ficha e o dano que cada item já tem.
function conferencia(armadilha, ficha) {
  const nivel = nivelDaSkill(ficha, "preparacao_armadilhas");
  const linha = el("p", nivel ? `Preparação de Armadilhas nível ${nivel} na ficha.` : "⚠ A ficha não tem a skill Preparação de Armadilhas.", nivel ? "armadilha-ajuda" : "armadilha-motivo");
  carregarItens().then(itens => {
    const registros = armadilha.itens.map(item => itens.get(item.id)?.registro && `${item.nome}: ${itens.get(item.id).registro}`).filter(Boolean);
    if (registros.length) linha.append(` Na ficha dos itens: ${registros.join("; ")}.`);
  }).catch(erro => console.error("Falha ao conferir os itens", erro));
  return linha;
}

// ---------- Itens que saem da bolsa ----------
const lerBolsa = async fichaId => (await getDocs(collection(db, "player_inventory", fichaId, "items"))).docs.map(item => ({ ...item.data(), id:item.id }));
const unidades = item => {
  const quantidade = item.quantidade ?? 1;
  return !item.vendido && !item.forSale && !item.consumido && Number.isSafeInteger(quantidade) && quantidade > 0 ? quantidade : 0;
};
// Acha cada item da receita na bolsa. "gastos" (id na bolsa → quantidade) já traz o que mais sai nesta avaliação e recebe o que a armadilha gasta.
// Item digitado à mão que não está na bolsa vai para "aMao": o site não sabe o que é.
function separarItens(receita, bolsa, gastos = new Map()) {
  const saem = [], faltam = [], aMao = [];
  for (const item of receita) {
    const pilhas = bolsa.filter(pilha => unidades(pilha) && ((item.id && String(pilha.catalogId || "").replace(/^(basico-|oficio-)/, "") === item.id) || dobrar(pilha.nome || pilha.name) === dobrar(item.nome)))
      .sort((a, b) => unidades(a) - unidades(b));
    if (!item.id && !pilhas.length) { aMao.push(item); continue; }
    let falta = item.qtd;
    for (const pilha of pilhas) {
      const usa = Math.min(falta, unidades(pilha) - (gastos.get(pilha.id) || 0));
      if (usa > 0) { gastos.set(pilha.id, (gastos.get(pilha.id) || 0) + usa); falta -= usa; }
    }
    if (falta < item.qtd) saem.push({ ...item, qtd:item.qtd - falta });
    if (falta) faltam.push({ ...item, qtd:falta });
  }
  return { saem, faltam, aMao };
}
// Põe em "gastos" os itens das armadilhas que vão gastar da bolsa e anota em cada uma o que saiu. Falta de item impede a aprovação.
export function gastarNasArmadilhas(armadilhas, gastos) {
  for (const feita of armadilhas) {
    if (!feita.bolsa) continue;
    const { saem, faltam } = separarItens(feita.armadilha.itens, feita.bolsa, gastos);
    if (faltam.length) throw new RangeError(`“${feita.armadilha.nome}”: falta na bolsa do jogador ${textoDosItens(faltam)}. Peça ajuste ou desmarque “Tirar os itens da bolsa”.`);
    feita.gastos = saem;
  }
}
function campoItens() {
  const rotulo = el("label", "", "armadilha-marcar"), marca = Object.assign(el("input"), { type:"checkbox", checked:true });
  rotulo.append(marca, el("span", "Tirar os itens da bolsa"));
  return { rotulo, marcado:() => marca.checked };
}
function resumoDosItens(armadilha, bolsa) {
  const { saem, faltam, aMao } = separarItens(armadilha.itens, bolsa);
  const linhas = [saem.length && ["Na bolsa do jogador: ", saem, "armadilha-ajuda"], faltam.length && ["⚠ Falta na bolsa: ", faltam, "armadilha-motivo"],
    aMao.length && ["Digitado pelo jogador, confira à mão: ", aMao, "armadilha-motivo"]].filter(Boolean);
  return linhas.map(([texto, itens, classe]) => el("p", texto + textoDosItens(itens), classe));
}

// Lê a armadilha de novo e devolve a função que aprova: o banco exige todas as leituras antes da primeira gravação.
export async function prepararArmadilha(transaction, { armadilha, dano, gastos = [] }, { pedidoId = "", cena = "" } = {}) {
  const lugar = doc(db, "armadilhas", armadilha.id), atual = (await transaction.get(lugar)).data();
  if (!atual || atual.status !== "pendente" || atual.fichaId !== armadilha.fichaId || !atual.atualizadaEm?.isEqual(armadilha.atualizadaEm)) {
    throw new Error(`A armadilha “${armadilha.nome}” mudou. Abra a avaliação de novo para conferir.`);
  }
  return () => {
    transaction.update(lugar, { status:"aprovada", dano, link:atual.link || (linkValido(cena) ? cena : ""), aprovadaEm:serverTimestamp(), aprovadaPor:auth.currentUser.uid, gastos, ...(pedidoId ? { pedidoId } : {}) });
    transaction.set(doc(collection(db, "notifications")), aviso(armadilha, "Armadilha aprovada", `“${armadilha.nome}” foi aprovada com dano ${dano}.${gastos.length ? ` Saiu da sua bolsa: ${textoDosItens(gastos)}.` : ""}`));
  };
}
// Aprovação pela fila, sem cena: a armadilha e os itens mudam juntos ou nada muda.
async function aprovarNaFila(feita) {
  const gastos = new Map();
  gastarNasArmadilhas([feita], gastos);
  await runTransaction(db, async transaction => {
    const pilhas = await Promise.all([...gastos].map(async ([id, quantidade]) => {
      const lugar = doc(db, "player_inventory", feita.armadilha.fichaId, "items", id), pilha = await transaction.get(lugar);
      const resta = unidades(pilha.data() ?? { vendido:true }) - quantidade;
      if (resta < 0) throw new Error("A bolsa do jogador mudou. Tente aprovar de novo.");
      return { lugar, resta };
    }));
    const aprovar = await prepararArmadilha(transaction, feita);
    for (const { lugar, resta } of pilhas) transaction.update(lugar, resta ? { quantidade:resta } : { vendido:true, vendidoEm:serverTimestamp() });
    aprovar();
  });
}
async function pedirAjuste(armadilha, motivo) {
  const lugar = doc(db, "armadilhas", armadilha.id);
  await runTransaction(db, async transaction => {
    const atual = (await transaction.get(lugar)).data();
    if (atual?.status !== "pendente" || !atual.atualizadaEm?.isEqual(armadilha.atualizadaEm)) throw new Error("A armadilha mudou. Recarregue a lista.");
    transaction.update(lugar, { status:"ajustar", motivo });
  });
  await addDoc(collection(db, "notifications"), aviso(armadilha, "Armadilha: a ADM pediu ajuste", `“${armadilha.nome}”: ${motivo}`));
}

// Fila de todas as armadilhas pendentes. "pedidos" são as solicitações de XP abertas, para dizer qual cena já traz a armadilha.
export async function mostrarFila(fichas, pedidos) {
  const lista = document.getElementById("armadilhas-lista"), secao = document.getElementById("armadilhas-secao");
  const contar = () => { document.getElementById("armadilhas-total").textContent = `(${lista.querySelectorAll(".armadilha").length})`; };
  try {
    const pendentes = await armadilhasPendentes(db);
    lista.replaceChildren(...(pendentes.length ? pendentes.map(armadilha => {
      const ficha = fichas.find(item => item.id === armadilha.fichaId), dano = campoDano(armadilha), itens = campoItens();
      const pedido = pedidos.find(item => item.armadilhas?.some(outra => outra.id === armadilha.id));
      const caixa = el("article", "", "armadilha"), acoes = el("div", "", "armadilha-acoes"), recado = el("p", "", "armadilha-motivo");
      const aprovar = Object.assign(el("button", "Aprovar"), { type:"button" }), ajustar = Object.assign(el("button", "Pedir ajuste"), { type:"button" });
      const motivo = Object.assign(el("input"), { maxLength:LIMITES.motivo, placeholder:"O que o jogador precisa ajustar?" });
      motivo.setAttribute("aria-label", "O que ajustar");
      recado.setAttribute("role", "status");
      const fazer = async acao => {
        aprovar.disabled = ajustar.disabled = true;
        try {
          const texto = await acao();
          caixa.replaceChildren(el("p", texto, "armadilha-ajuda"));
          caixa.className = "armadilha-feita";
          contar();
        } catch (erro) {
          console.error("Falha ao avaliar a armadilha", erro);
          recado.textContent = erro.message;
          aprovar.disabled = ajustar.disabled = false;
        }
      };
      aprovar.addEventListener("click", () => fazer(async () => {
        const valor = dano.valor();
        const feita = { armadilha, dano:valor, bolsa:itens.marcado() ? await lerBolsa(armadilha.fichaId) : null };
        await aprovarNaFila(feita);
        return `✓ “${armadilha.nome}” aprovada com dano ${valor}.${feita.gastos?.length ? ` Saiu da bolsa: ${textoDosItens(feita.gastos)}.` : ""}`;
      }));
      ajustar.addEventListener("click", () => fazer(async () => {
        const texto = motivo.value.trim();
        if (texto.length < 5) { motivo.focus(); throw new RangeError("Escreva o que o jogador precisa ajustar."); }
        await pedirAjuste(armadilha, texto);
        return `“${armadilha.nome}” voltou para o jogador ajustar.`;
      }));
      acoes.append(dano.rotulo, aprovar, motivo, ajustar);
      caixa.append(el("h3", `${armadilha.nome} · ${ficha?.nick || armadilha.fichaId}`),
        ...(pedido ? [el("p", "O jogador marcou esta armadilha numa cena que está na lista abaixo. Você pode aprovar as duas juntas em “Avaliar”.", "armadilha-ajuda")] : []),
        dadosDaArmadilha(armadilha), conferencia(armadilha, ficha), itens.rotulo, acoes, recado);
      return caixa;
    }) : [el("p", "Nenhuma armadilha esperando.", "armadilha-ajuda")]));
    secao.open = pendentes.length > 0;
    contar();
  } catch (erro) {
    console.error("Falha ao carregar as armadilhas", erro);
    lista.textContent = "Não foi possível carregar as armadilhas.";
  }
}

// Caixa na avaliação da cena, como a da missão de bento. Devolve a função que lê as marcadas: [{ armadilha, dano, bolsa }], com bolsa nula quando os itens ficam com o jogador.
export async function mostrarNaAvaliacao(pedido, ficha, vigente) {
  let caixa = document.getElementById("xp-request-armadilhas");
  if (!caixa) {
    caixa = Object.assign(el("div"), { id:"xp-request-armadilhas" });
    document.getElementById("xp-request-context").append(caixa);
  }
  caixa.hidden = true;
  caixa.replaceChildren();
  try {
    const pendentes = await armadilhasPendentes(db, ficha.id);
    if (!vigente() || !pendentes.length) return () => [];
    const bolsa = await lerBolsa(ficha.id);
    if (!vigente()) return () => [];
    const linhas = pendentes.map(armadilha => {
      const dano = campoDano(armadilha), itens = campoItens(), marcada = Boolean(pedido.armadilhas?.some(item => item.id === armadilha.id));
      const rotulo = el("label", "", "armadilha-marcar"), marca = Object.assign(el("input"), { type:"checkbox", value:armadilha.id, checked:marcada });
      const linha = el("div", "", "armadilha"), detalhes = el("details");
      rotulo.append(marca, el("span", `Sim, fez a armadilha “${armadilha.nome}” nesta cena. Aprovar junto com o XP.`));
      detalhes.append(el("summary", "Ver a armadilha"), dadosDaArmadilha(armadilha));
      linha.append(rotulo, ...(marcada ? [] : [el("p", "O jogador não marcou esta armadilha na cena.", "armadilha-ajuda")]), detalhes, conferencia(armadilha, ficha), ...resumoDosItens(armadilha, bolsa), itens.rotulo, dano.rotulo);
      return { linha, ler:() => marca.checked ? [{ armadilha, dano:dano.valor(), bolsa:itens.marcado() ? bolsa : null }] : [] };
    });
    caixa.append(el("strong", "🪤 Fez uma armadilha?"), ...linhas.map(item => item.linha),
      el("p", "Os itens da receita saem sozinhos: não repita em “Gastou Item?”. Armadilha desmarcada continua na fila de Solicitações XP.", "armadilha-ajuda"));
    caixa.hidden = false;
    return () => linhas.flatMap(item => item.ler());
  } catch (erro) {
    console.error("Falha ao carregar as armadilhas do jogador", erro);
    if (vigente()) { caixa.textContent = "Não foi possível carregar as armadilhas deste jogador. O XP pode ser dado; aprove a armadilha depois, na fila."; caixa.hidden = false; }
    return () => [];
  }
}
