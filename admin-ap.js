// Aba "AP nas vilas" da ADM: lança ganho ou perda de Aprovação Pública com motivo.
import { db, observeSession } from "./oauth.js";
import { lancarAP } from "./ap.js?v=ap3";
import { AP, tituloAP } from "./ap-regras.js?v=ap1";
import {
  collection, getDocs, limit, query, runTransaction, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const campo = nome => document.getElementById(`ap-adm-${nome}`);
let autor = null, carregadas = false, clas = new Map();
observeSession(user => { autor = user?.uid ?? null; });

// value = AP da tabela; "" deixa o número livre, para mais ou para menos.
const opcoes = [
  ["Outro (digite o valor)", "", ""],
  ...Object.entries(AP.missao).map(([rank, valor]) => [`Missão pela vila, rank ${rank}`, valor, `Missão rank ${rank} pela vila`]),
  ["Rota simples compartilhada", AP.rota.simples, "Compartilhou uma rota simples"],
  ["Rota comercial compartilhada", AP.rota.comercial, "Compartilhou uma rota comercial"],
  ["Rota de recursos compartilhada", AP.rota.recursos, "Compartilhou uma rota de recursos"],
  [`Construção (de ${AP.construcao.minimo} a ${AP.construcao.maximo}, conforme a obra)`, AP.construcao.minimo, "Construção: "]
];
campo("ato").replaceChildren(...opcoes.map(([nome, valor, motivo]) => {
  const opcao = new Option(nome, valor);
  opcao.dataset.motivo = motivo;
  return opcao;
}));
campo("ato").addEventListener("change", () => {
  campo("valor").value = campo("ato").value;
  campo("motivo").value = campo("ato").selectedOptions[0].dataset.motivo;
});

document.querySelector('[data-tab="ap"]').addEventListener("click", async () => {
  if (carregadas) return;
  carregadas = true;
  try {
    const vilas = await getDocs(query(collection(db, "map_locations"), where("type", "==", "vila")));
    clas = new Map(vilas.docs.map(vila => [vila.id, vila.data().cla]));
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
  const nick = campo("nick").value.trim(), valor = campo("valor").valueAsNumber, motivo = campo("motivo").value.trim(), perdoar = campo("perdoar").checked;
  if (!autor || !campo("vila").value) return;
  if (!Number.isInteger(valor) || (valor === 0 && !perdoar) || motivo.length < 3) {
    status.textContent = "Informe um número diferente de zero e o motivo.";
    return;
  }
  if (botao) botao.disabled = true;
  status.textContent = "Lançando…";
  try {
    const achadas = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(10)));
    // Nick repetido: vale a ficha do clã da vila.
    const fichas = achadas.size > 1 ? achadas.docs.filter(ficha => ficha.data().cla === clas.get(campo("vila").value)) : achadas.docs;
    if (fichas.length !== 1) throw new RangeError(achadas.empty ? `Nenhuma ficha com o nick ${nick}.` : `Há mais de uma ficha com o nick ${nick}.`);
    const pontos = await runTransaction(db, transaction => lancarAP(transaction, {
      vilaId:campo("vila").value, fichaId:fichas[0].id, valor, motivo, autor, perdoar
    }));
    const titulo = tituloAP(pontos);
    status.textContent = `${nick} agora tem ${pontos} AP em ${campo("vila").selectedOptions[0].text}${titulo ? ` (${titulo})` : ""}${perdoar ? " e não está mais banido" : ""}.`;
    campo("perdoar").checked = false;
    campo("ato").value = campo("valor").value = campo("motivo").value = "";
  } catch (error) {
    status.textContent = error instanceof RangeError ? error.message : "Não foi possível lançar a AP.";
    console.error(error);
  } finally {
    if (botao) botao.disabled = false;
  }
});
