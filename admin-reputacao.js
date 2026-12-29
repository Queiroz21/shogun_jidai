// AP e Fama dentro da avaliação de XP: a ADM diz quanto a cena valeu e para qual vila, e tudo entra na mesma gravação do XP.
import { db } from "./oauth.js";
import { prepararAP } from "./ap.js?v=revisao1";
import { AP } from "./ap-regras.js?v=ap3";
import { prepararFama } from "./fama.js?v=2";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const campo = nome => document.getElementById(`xp-${nome}`);
// Valor da tabela; "" deixa o número livre, para mais ou para menos.
const ATOS = [
  ...Object.entries(AP.missao).map(([rank, valor]) => [`Missão pela vila, rank ${rank}`, valor]),
  ["Rota simples compartilhada", AP.rota.simples], ["Rota comercial compartilhada", AP.rota.comercial], ["Rota de recursos compartilhada", AP.rota.recursos],
  [`Construção (de ${AP.construcao.minimo} a ${AP.construcao.maximo}, conforme a obra)`, AP.construcao.minimo],
  ["Outro motivo (digite o valor)", ""]
];
campo("ap-ato").replaceChildren(...ATOS.map(([nome, valor]) => new Option(nome, valor)));
const valorDaTabela = () => { campo("ap-valor").value = campo("ap-ato").value; };
campo("ap-ato").addEventListener("change", valorDaTabela);

let vilas = null;
const carregarVilas = () => vilas ??= getDocs(query(collection(db, "map_locations"), where("type", "==", "vila"))).then(({ docs }) => {
  campo("ap-vila").replaceChildren(new Option("Escolha a vila", ""), ...docs.map(vila => new Option(vila.data().name ?? vila.id, vila.id))
    .sort((a, b) => a.text.localeCompare(b.text, "pt-BR")));
}).catch(error => {
  vilas = null;
  campo("ap-vila").replaceChildren(new Option("Não foi possível carregar. Desmarque e marque de novo.", ""));
  console.error(error);
});
function mostrar() {
  campo("ap-campos").hidden = !campo("valeu-ap").checked;
  campo("fama-campos").hidden = !campo("valeu-fama").checked;
  if (campo("valeu-ap").checked) {
    if (campo("ap-valor").value === "") valorDaTabela();
    return carregarVilas();
  }
}
campo("valeu-ap").addEventListener("change", mostrar);
campo("valeu-fama").addEventListener("change", mostrar);
document.getElementById("xp-form").addEventListener("reset", () => setTimeout(mostrar));

// Quem participou da mesma cena costuma ganhar a mesma AP: a escolha do primeiro já vem pronta para o próximo.
let ultima = null;
const MARCAS = ["valeu-ap", "valeu-fama"], VALORES = ["ap-vila", "ap-ato", "ap-valor", "fama-valor"];
export const guardarReputacao = requestId => {
  ultima = requestId ? { requestId, marcas:MARCAS.map(nome => campo(nome).checked), valores:VALORES.map(nome => campo(nome).value) } : null;
};
export async function repetirReputacao(requestId) {
  const anterior = ultima?.requestId === requestId ? ultima : null;
  MARCAS.forEach((nome, i) => { campo(nome).checked = anterior?.marcas[i] ?? false; });
  campo("ap-perdoar").checked = false;
  await mostrar();
  VALORES.forEach((nome, i) => { if (anterior) campo(nome).value = anterior.valores[i]; });
}

// O que a ADM marcou no formulário, ou null. Erro de preenchimento vem como RangeError.
export function reputacaoDoFormulario() {
  const ap = campo("valeu-ap").checked ? { vilaId:campo("ap-vila").value, vilaNome:campo("ap-vila").selectedOptions[0]?.text ?? "",
    valor:campo("ap-valor").valueAsNumber, perdoar:campo("ap-perdoar").checked, ato:campo("ap-ato").selectedOptions[0].text } : null;
  const fama = campo("valeu-fama").checked ? campo("fama-valor").valueAsNumber : null;
  if (ap && !ap.vilaId) throw new RangeError("Escolha para qual vila vai a AP.");
  if (ap && (!Number.isInteger(ap.valor) || (!ap.valor && !ap.perdoar))) throw new RangeError("Digite quanto a cena valeu de AP.");
  if (fama !== null && (!Number.isInteger(fama) || !fama)) throw new RangeError("Digite quanto a cena valeu de Fama no submundo.");
  return ap || fama ? { ap, fama } : null;
}

// Lê tudo o que precisa e devolve a função que grava, porque o banco exige todas as leituras antes da primeira gravação.
export async function prepararReputacao(transaction, { ap, fama }, { fichaId, comentario, autor }) {
  const cena = comentario.replace(/^Cena: /, "").trim().split("\n")[0];
  const [gravarAP, gravarFama] = await Promise.all([
    ap && prepararAP(transaction, { ...ap, fichaId, autor, motivo:`${/^(Outro|Construção)/.test(ap.ato) ? ap.ato.split(" (")[0] : ap.ato}: ${cena}`.slice(0, 160) }),
    fama && prepararFama(transaction, { fichaId, valor:fama, autor, motivo:`Cena: ${cena}`.slice(0, 160) })
  ]);
  return () => ({
    ...(ap ? { ap:{ vilaId:ap.vilaId, vilaNome:ap.vilaNome, valor:ap.valor, total:gravarAP(), perdoado:ap.perdoar } } : {}),
    ...(fama ? { fama:{ valor:fama, total:gravarFama() } } : {})
  });
}
export const textoReputacao = ({ ap, fama } = {}) => [
  ap && `AP em ${ap.vilaNome}: ${ap.valor > 0 ? "+" : ""}${ap.valor}${ap.perdoado ? " e sem banimento" : ""}`,
  fama && `Fama no submundo: ${fama.valor > 0 ? "+" : ""}${fama.valor}`
].filter(Boolean).join(". ");
