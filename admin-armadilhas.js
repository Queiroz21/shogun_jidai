// Armadilhas no painel da ADM: a fila para aprovar e a caixa dentro da avaliação da cena.
import { db, auth } from "./oauth.js";
import { addDoc, collection, doc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { LIMITES, armadilhasPendentes, carregarItens, dadosDaArmadilha, el, linkValido, nivelDaSkill } from "./armadilhas.js?v=1";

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

// Lê a armadilha de novo e devolve a função que aprova: o banco exige todas as leituras antes da primeira gravação.
export async function prepararArmadilha(transaction, { armadilha, dano }, { pedidoId = "", cena = "" } = {}) {
  const lugar = doc(db, "armadilhas", armadilha.id), atual = (await transaction.get(lugar)).data();
  if (!atual || atual.status !== "pendente" || atual.fichaId !== armadilha.fichaId || !atual.atualizadaEm?.isEqual(armadilha.atualizadaEm)) {
    throw new Error(`A armadilha “${armadilha.nome}” mudou. Abra a avaliação de novo para conferir.`);
  }
  return () => {
    transaction.update(lugar, { status:"aprovada", dano, link:atual.link || (linkValido(cena) ? cena : ""), aprovadaEm:serverTimestamp(), aprovadaPor:auth.currentUser.uid, ...(pedidoId ? { pedidoId } : {}) });
    transaction.set(doc(collection(db, "notifications")), aviso(armadilha, "Armadilha aprovada", `“${armadilha.nome}” foi aprovada com dano ${dano}.`));
  };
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
      const ficha = fichas.find(item => item.id === armadilha.fichaId), dano = campoDano(armadilha);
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
        await runTransaction(db, async transaction => (await prepararArmadilha(transaction, { armadilha, dano:valor }))());
        return `✓ “${armadilha.nome}” aprovada com dano ${valor}.`;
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
        dadosDaArmadilha(armadilha), conferencia(armadilha, ficha), acoes, recado);
      return caixa;
    }) : [el("p", "Nenhuma armadilha esperando.", "armadilha-ajuda")]));
    secao.open = pendentes.length > 0;
    contar();
  } catch (erro) {
    console.error("Falha ao carregar as armadilhas", erro);
    lista.textContent = "Não foi possível carregar as armadilhas.";
  }
}

// Caixa na avaliação da cena, como a da missão de bento. Devolve a função que lê as marcadas: [{ armadilha, dano }].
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
    const linhas = pendentes.map(armadilha => {
      const dano = campoDano(armadilha), marcada = Boolean(pedido.armadilhas?.some(item => item.id === armadilha.id));
      const rotulo = el("label", "", "armadilha-marcar"), marca = Object.assign(el("input"), { type:"checkbox", value:armadilha.id, checked:marcada });
      const linha = el("div", "", "armadilha"), detalhes = el("details");
      rotulo.append(marca, el("span", `A armadilha “${armadilha.nome}” foi criada nesta cena. Aprovar junto com o XP.`));
      detalhes.append(el("summary", "Ver a armadilha"), dadosDaArmadilha(armadilha));
      linha.append(rotulo, ...(marcada ? [] : [el("p", "O jogador não marcou esta armadilha na cena.", "armadilha-ajuda")]), detalhes, conferencia(armadilha, ficha), dano.rotulo);
      return { linha, ler:() => marca.checked ? [{ armadilha, dano:dano.valor() }] : [] };
    });
    caixa.append(el("strong", "🪤 Armadilhas do jogador esperando aprovação"), ...linhas.map(item => item.linha),
      el("p", "Desmarcada, a armadilha continua na fila de Solicitações XP.", "armadilha-ajuda"));
    caixa.hidden = false;
    return () => linhas.flatMap(item => item.ler());
  } catch (erro) {
    console.error("Falha ao carregar as armadilhas do jogador", erro);
    if (vigente()) { caixa.textContent = "Não foi possível carregar as armadilhas deste jogador. O XP pode ser dado; aprove a armadilha depois, na fila."; caixa.hidden = false; }
    return () => [];
  }
}
