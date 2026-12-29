// Check de "Alfa" do cão Inuzuka: só a ADM marca, e só com ele o cão passa do Rank A.
import { deleteField, doc, getDoc, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { caesDaFicha } from "./inuzuka-cao.js?v=revisao1";

export function setupCaoAlfa(db, getPlayers) {
  const select = document.getElementById("cao-alfa-player");
  const lista = document.getElementById("cao-alfa-lista");
  const mensagem = document.getElementById("cao-alfa-message");
  if (!select || !lista || !mensagem) return;

  const aba = document.querySelector('[data-tab="cao-alfa"]');
  const inuzukas = getPlayers().filter(player => caesDaFicha(player).length)
    .sort((a, b) => String(a.nick).localeCompare(String(b.nick), "pt-BR"));
  const pediu = ficha => caesDaFicha(ficha).some(({ cao }) => cao.alfaPedido && cao.alfa !== true);
  const pendentes = new Set(inuzukas.filter(pediu).map(player => player.id));

  // Quem pediu o Alfa aparece primeiro, e a aba mostra quantos esperam.
  const listar = () => {
    const escolhido = select.value;
    const opcoes = [...inuzukas].sort((a, b) => pendentes.has(b.id) - pendentes.has(a.id))
      .map(player => new Option(`${pendentes.has(player.id) ? "⏳ " : ""}${player.nick || player.id} · Nível ${player.nivel ?? 1}${pendentes.has(player.id) ? " · pediu Alfa" : ""}`, player.id));
    select.replaceChildren(new Option(opcoes.length ? "Selecione um Inuzuka..." : "Nenhum Inuzuka com ficha ativa", ""), ...opcoes);
    select.value = escolhido;
    if (aba) aba.textContent = `Cão Alfa (Inuzuka)${pendentes.size ? ` · ${pendentes.size} ${pendentes.size === 1 ? "pedido" : "pedidos"}` : ""}`;
  };
  listar();

  const mostrar = async () => {
    const id = select.value;
    lista.replaceChildren();
    if (!id) return;
    const snap = await getDoc(doc(db, "fichas", id));
    if (select.value !== id) return;
    pendentes[pediu(snap.data() ?? {}) ? "add" : "delete"](id);
    listar();
    lista.replaceChildren(...caesDaFicha(snap.data() ?? {}).map(({ campo, cao, nome, rank, fase }, indice) => {
      const check = Object.assign(document.createElement("input"), { type: "checkbox", id: `cao-alfa-${campo}`, checked: cao.alfa === true, disabled: !cao.desde });
      const label = document.createElement("label");
      label.append(check, ` ${indice + 1}º cão: ${nome || "sem nome"} · Rank ${rank} (${fase.nome}) · Alfa${cao.alfaPedido && cao.alfa !== true ? " (pedido pelo jogador)" : ""}${cao.desde ? "" : " (o jogador ainda não registrou este cão)"}`);
      check.onchange = async () => {
        check.disabled = true;
        const marcado = check.checked;
        try {
          await updateDoc(doc(db, "fichas", id), {
            [`${campo}.alfa`]: marcado ? true : deleteField(),
            [`${campo}.alfaEm`]: marcado ? serverTimestamp() : deleteField(),
            [`${campo}.alfaPedido`]: deleteField()
          });
          mensagem.textContent = marcado ? "✅ Cão marcado como Alfa." : "✅ Alfa retirado: o cão volta a parar no Rank A.";
          await mostrar();
        } catch (error) {
          console.error("Falha ao salvar o Alfa", error);
          check.checked = !marcado;
          check.disabled = false;
          mensagem.textContent = "Não foi possível salvar o Alfa.";
        }
      };
      if (!cao.alfaPedido || cao.alfa === true) return label;
      const recusar = Object.assign(document.createElement("button"), { type: "button", textContent: "Recusar pedido" });
      recusar.onclick = async () => {
        recusar.disabled = true;
        try {
          await updateDoc(doc(db, "fichas", id), { [`${campo}.alfaPedido`]: deleteField() });
          mensagem.textContent = "Pedido recusado. O jogador pode pedir de novo.";
          await mostrar();
        } catch (error) {
          console.error("Falha ao recusar o Alfa", error);
          recusar.disabled = false;
          mensagem.textContent = "Não foi possível recusar o pedido.";
        }
      };
      const linha = document.createElement("div");
      linha.append(label, recusar);
      return linha;
    }));
  };
  select.onchange = () => { mensagem.textContent = ""; mostrar().catch(error => { console.error(error); mensagem.textContent = "Não foi possível abrir a ficha."; }); };
}
