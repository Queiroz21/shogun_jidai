// Check de "Alfa" do cão Inuzuka: só a ADM marca, e só com ele o cão passa do Rank A.
import { deleteField, doc, getDoc, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { caesDaFicha } from "./inuzuka-cao.js?v=3";

export function setupCaoAlfa(db, getPlayers) {
  const select = document.getElementById("cao-alfa-player");
  const lista = document.getElementById("cao-alfa-lista");
  const mensagem = document.getElementById("cao-alfa-message");
  if (!select || !lista || !mensagem) return;

  const opcoes = getPlayers().filter(player => caesDaFicha(player).length)
    .sort((a, b) => String(a.nick).localeCompare(String(b.nick), "pt-BR"))
    .map(player => new Option(`${player.nick || player.id} · Nível ${player.nivel ?? 1}`, player.id));
  select.replaceChildren(new Option(opcoes.length ? "Selecione um Inuzuka..." : "Nenhum Inuzuka com ficha ativa", ""), ...opcoes);

  const mostrar = async () => {
    const id = select.value;
    lista.replaceChildren();
    if (!id) return;
    const snap = await getDoc(doc(db, "fichas", id));
    if (select.value !== id) return;
    lista.replaceChildren(...caesDaFicha(snap.data() ?? {}).map(({ campo, cao, nome, rank, fase }, indice) => {
      const check = Object.assign(document.createElement("input"), { type: "checkbox", id: `cao-alfa-${campo}`, checked: cao.alfa === true, disabled: !cao.desde });
      const label = document.createElement("label");
      label.append(check, ` ${indice + 1}º cão: ${nome || "sem nome"} · Rank ${rank} (${fase.nome}) · Alfa${cao.desde ? "" : " (o jogador ainda não registrou este cão)"}`);
      check.onchange = async () => {
        check.disabled = true;
        const marcado = check.checked;
        try {
          await updateDoc(doc(db, "fichas", id), {
            [`${campo}.alfa`]: marcado ? true : deleteField(),
            [`${campo}.alfaEm`]: marcado ? serverTimestamp() : deleteField()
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
      return label;
    }));
  };
  select.onchange = () => { mensagem.textContent = ""; mostrar().catch(error => { console.error(error); mensagem.textContent = "Não foi possível abrir a ficha."; }); };
}
