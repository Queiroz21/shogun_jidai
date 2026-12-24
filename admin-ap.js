// Aba "AP nas vilas" da ADM: lança ganho ou perda de Aprovação Pública com motivo.
import { db, observeSession } from "./oauth.js";
import { lancarAP } from "./ap.js?v=ap1";
import { AP, rankAP, tituloAP, valorRoubo } from "./ap-regras.js?v=ap1";
import { stockEntries, villageBalances } from "./estoque-vila.js?v=ap1";
import {
  collection, getDocs, limit, query, runTransaction, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const campo = nome => document.getElementById(`ap-adm-${nome}`);
let autor = null, carregadas = false;
observeSession(user => { autor = user?.uid ?? null; });

// value = AP da tabela; "roubo" calcula pelo item; "" deixa o número livre.
const opcoes = [
  ["Outro (digite o valor)", "", ""],
  ...Object.entries(AP.missao).map(([rank, valor]) => [`Missão pela vila, rank ${rank}`, valor, `Missão rank ${rank} pela vila`]),
  ["Rota simples compartilhada", AP.rota.simples, "Compartilhou uma rota simples"],
  ["Rota comercial compartilhada", AP.rota.comercial, "Compartilhou uma rota comercial"],
  ["Rota de recursos compartilhada", AP.rota.recursos, "Compartilhou uma rota de recursos"],
  [`Construção (de ${AP.construcao.minimo} a ${AP.construcao.maximo}, conforme a obra)`, AP.construcao.minimo, "Construção: "],
  ["Roubo do estoque da vila", "roubo", ""]
];
campo("ato").replaceChildren(...opcoes.map(([nome, valor, motivo]) => {
  const opcao = new Option(nome, valor);
  opcao.dataset.motivo = motivo;
  return opcao;
}));
const roubando = () => campo("ato").value === "roubo";
let estoque = [];

function valorDoRoubo() {
  const item = estoque[campo("item").value];
  campo("qtd").max = item?.quantidade ?? 1;
  const qtd = campo("qtd").valueAsNumber;
  campo("valor").value = item?.rank && qtd > 0 ? valorRoubo(item.rank, qtd, item.preferido) : "";
  campo("motivo").value = item && qtd > 0 ? `Roubou ${qtd}× ${item.nome}${item.rank ? ` (rank ${item.rank})` : ""}`.slice(0, 160) : "";
}
async function listarEstoque() {
  const vilaId = campo("vila").value;
  estoque = [];
  campo("item").replaceChildren(new Option(vilaId ? "Carregando…" : "Escolha a vila primeiro", ""));
  if (!vilaId) return;
  const [saldos, catalogo] = await Promise.all([villageBalances(vilaId), stockEntries()]);
  if (campo("vila").value !== vilaId) return;
  estoque = saldos.map(({ id, quantity }) => {
    const entrada = catalogo.get(id);
    return { itemId:id, nome:entrada?.nome ?? id, rank:entrada?.rank ?? "", tipo:entrada?.type ?? entrada?.tipo ?? "",
      quantidade:quantity, preferido:preferidos.get(vilaId) === id };
  }).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  campo("item").replaceChildren(...(estoque.length ? estoque.map((item, i) =>
    new Option(`${item.nome}${rankAP(item.rank) ? ` · rank ${item.rank}` : " · sem rank"} · tem ${item.quantidade}`, i)) : [new Option("Estoque vazio", "")]));
  valorDoRoubo();
}
const atualizarEstoque = () => listarEstoque().catch(error => {
  campo("status").textContent = "Não foi possível ler o estoque desta vila.";
  console.error(error);
});
campo("ato").addEventListener("change", () => {
  campo("roubo").hidden = !roubando();
  if (roubando()) { atualizarEstoque(); return; }
  campo("valor").value = campo("ato").value;
  campo("motivo").value = campo("ato").selectedOptions[0].dataset.motivo;
});
campo("vila").addEventListener("change", () => { if (roubando()) atualizarEstoque(); });
for (const nome of ["item", "qtd"]) campo(nome).addEventListener("input", valorDoRoubo);
const preferidos = new Map();

document.querySelector('[data-tab="ap"]').addEventListener("click", async () => {
  if (carregadas) return;
  carregadas = true;
  try {
    const vilas = await getDocs(query(collection(db, "map_locations"), where("type", "==", "vila")));
    for (const vila of vilas.docs) preferidos.set(vila.id, vila.data().materialPreferido);
    campo("vila").replaceChildren(new Option("Escolha a vila", ""), ...vilas.docs
      .map(vila => new Option(vila.data().name ?? vila.id, vila.id)).sort((a, b) => a.text.localeCompare(b.text, "pt-BR")));
  } catch (error) {
    carregadas = false;
    campo("status").textContent = "Não foi possível carregar as vilas. Abra a aba de novo.";
    console.error(error);
  }
});

campo("form").addEventListener("submit", async event => {
  event.preventDefault();
  const botao = event.submitter, status = campo("status");
  const nick = campo("nick").value.trim(), valor = campo("valor").valueAsNumber, motivo = campo("motivo").value.trim();
  if (!autor || !campo("vila").value) return;
  if (!Number.isInteger(valor) || valor === 0 || motivo.length < 3) {
    status.textContent = "Informe um número diferente de zero e o motivo.";
    return;
  }
  let roubo = null;
  if (roubando()) {
    const item = estoque[campo("item").value], quantidade = campo("qtd").valueAsNumber;
    if (!item || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > item.quantidade) {
      status.textContent = "Escolha o item e uma quantidade que exista no estoque.";
      return;
    }
    if (valor > 0) {
      status.textContent = "Roubo tira AP: use um número negativo.";
      return;
    }
    roubo = { ...item, quantidade };
  }
  if (botao) botao.disabled = true;
  status.textContent = "Lançando…";
  try {
    const achadas = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(2)));
    if (achadas.size !== 1) throw new RangeError(achadas.empty ? `Nenhuma ficha com o nick ${nick}.` : `Há mais de uma ficha com o nick ${nick}.`);
    const pontos = await runTransaction(db, transaction => lancarAP(transaction, {
      vilaId:campo("vila").value, fichaId:achadas.docs[0].id, valor, motivo, autor, roubo
    }));
    const titulo = tituloAP(pontos);
    status.textContent = `${nick} agora tem ${pontos} AP em ${campo("vila").selectedOptions[0].text}${titulo ? ` (${titulo})` : ""}.${roubo ? " O item foi para a bolsa." : ""}`;
    campo("ato").value = campo("valor").value = campo("motivo").value = "";
    campo("roubo").hidden = true;
  } catch (error) {
    status.textContent = error instanceof RangeError ? error.message : "Não foi possível lançar a AP.";
    console.error(error);
  } finally {
    if (botao) botao.disabled = false;
  }
});
