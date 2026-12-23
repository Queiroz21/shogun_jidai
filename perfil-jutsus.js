// Jutsus aprendidos (fichas.jutsus, gravado só pela ADM). Rank e gasto seguem a Wiki; a cópia da ficha é a reserva.
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { RANKS_JUTSU, gastoDoJutsu, textoGasto, vigorDoGasto } from "./jutsu-custo.js?v=1";

const naWiki = new Map();
function lerWiki(db, id) {
  if (!naWiki.has(id)) {
    const ler = colecao => getDoc(doc(db, colecao, id)).then(snap => snap.data()).catch(() => undefined);
    naWiki.set(id, Promise.all([ler("wiki_jutsu_ranks"), ler("wiki_jutsu_fichas")]));
  }
  return naWiki.get(id);
}

export async function carregarJutsusDaFicha(db, ficha) {
  const lista = await Promise.all(Object.entries(ficha.jutsus || {}).map(async ([id, guardado]) => {
    const [rank, tecnica] = await lerWiki(db, id);
    const jutsu = { id, ...guardado, ...tecnica, rank:rank?.rank || guardado.rank };
    return { ...jutsu, gasto:gastoDoJutsu(ficha, jutsu) };
  }));
  return lista.sort((a, b) => RANKS_JUTSU.indexOf(a.rank) - RANKS_JUTSU.indexOf(b.rank) || a.nome.localeCompare(b.nome, "pt-BR"));
}

export const linhaDoJutsu = jutsu => `${jutsu.nome} — Rank ${jutsu.rank} — ${textoGasto(jutsu.gasto)}`;

export async function mostrarJutsus(painel, carregando) {
  const jutsus = await carregando;
  painel.hidden = false;
  const titulo = document.createElement("h2");
  titulo.textContent = "Jutsus aprendidos";
  if (!jutsus.length) {
    const vazio = document.createElement("p");
    vazio.append("Nenhum jutsu registrado. Indique o que aprendeu ao ");
    const link = document.createElement("a");
    link.href = "solicitar_xp.html";
    link.textContent = "enviar a cena para avaliação";
    vazio.append(link, ".");
    painel.replaceChildren(titulo, vazio);
    return;
  }
  const tabela = document.createElement("table");
  tabela.className = "jutsus-tabela";
  const topo = tabela.createTHead().insertRow();
  for (const nome of ["Jutsu", "Rank", "Gasto"]) {
    const celula = document.createElement("th");
    celula.scope = "col";
    celula.textContent = nome;
    topo.append(celula);
  }
  const corpo = tabela.createTBody();
  for (const jutsu of jutsus) {
    const linha = corpo.insertRow();
    const link = document.createElement("a");
    link.href = `index.html#${jutsu.id}`;
    link.textContent = jutsu.nome;
    linha.insertCell().append(link);
    linha.insertCell().textContent = jutsu.rank;
    const { custo, manutencao, base, pct, passiva, notas } = jutsu.gasto;
    const gasto = linha.insertCell();
    const valor = document.createElement("strong");
    valor.textContent = custo === null ? "A definir" : `${custo} CH${manutencao ? ` + ${manutencao}/turno` : ""}`;
    const detalhe = document.createElement("small");
    detalhe.textContent = [pct ? `era ${base} CH, ${pct > 0 ? "+" : "−"}${Math.abs(pct)}% por ${passiva}` : notas.length ? passiva : "",
      ...notas, custo === null ? "" : `sem Chakra: ${vigorDoGasto(jutsu.gasto)} de Vigor`].filter(Boolean).join(" · ");
    gasto.append(valor, detalhe);
  }
  painel.replaceChildren(titulo, tabela);
}
