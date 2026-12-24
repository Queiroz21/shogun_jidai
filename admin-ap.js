// Aba "AP nas vilas" da ADM: lança ganho ou perda de Aprovação Pública com motivo.
import { db, observeSession } from "./oauth.js";
import { lancarAP } from "./ap.js?v=ap1";
import {
  collection, getDocs, limit, query, runTransaction, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const campo = nome => document.getElementById(`ap-adm-${nome}`);
let autor = null, carregadas = false;
observeSession(user => { autor = user?.uid ?? null; });

document.querySelector('[data-tab="ap"]').addEventListener("click", async () => {
  if (carregadas) return;
  carregadas = true;
  try {
    const vilas = await getDocs(query(collection(db, "map_locations"), where("type", "==", "vila")));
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
  if (botao) botao.disabled = true;
  status.textContent = "Lançando…";
  try {
    const achadas = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(2)));
    if (achadas.size !== 1) throw new RangeError(achadas.empty ? `Nenhuma ficha com o nick ${nick}.` : `Há mais de uma ficha com o nick ${nick}.`);
    const pontos = await runTransaction(db, transaction => lancarAP(transaction, {
      vilaId:campo("vila").value, fichaId:achadas.docs[0].id, valor, motivo, autor
    }));
    status.textContent = `${nick} agora tem ${pontos} AP em ${campo("vila").selectedOptions[0].text}.`;
    campo("valor").value = campo("motivo").value = "";
  } catch (error) {
    status.textContent = error instanceof RangeError ? error.message : "Não foi possível lançar a AP.";
    console.error(error);
  } finally {
    if (botao) botao.disabled = false;
  }
});
