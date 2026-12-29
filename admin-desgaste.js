// Marcas de desgaste da armadura: o jogador só acrescenta; a ADM retira aqui depois do reparo em cena.
import { deleteField, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { estadoDaArmadura } from "./combate-calculos.js?v=revisao1";

export function setupDesgaste(db, getPlayers) {
  const select = document.getElementById("desgaste-player");
  const marcas = document.getElementById("desgaste-marcas");
  const salvar = document.getElementById("desgaste-salvar");
  const mensagem = document.getElementById("desgaste-message");
  if (!select || !marcas || !salvar || !mensagem) return;

  // Usa a lista que o painel já carregou: abrir a aba não gasta leitura.
  const comMarcas = new Map(getPlayers().map(player => [player.id, Number(player.desgaste) || 0]));
  const listar = () => {
    const escolhido = select.value;
    const jogadores = getPlayers().filter(player => player.atributosBase)
      .sort((a, b) => comMarcas.get(b.id) - comMarcas.get(a.id) || String(a.nick).localeCompare(String(b.nick), "pt-BR"));
    select.replaceChildren(new Option("Selecione um jogador...", ""), ...jogadores.map(({ id, nick }) => {
      const total = comMarcas.get(id);
      return new Option(`${nick || id}${total ? ` · ${total} ${total === 1 ? "marca" : "marcas"} (${estadoDaArmadura(total).nome})` : ""}`, id);
    }));
    select.value = escolhido;
  };
  listar();

  select.onchange = async () => {
    const id = select.value;
    mensagem.textContent = "";
    salvar.disabled = true;
    marcas.value = 0;
    if (!id) return;
    try {
      const atual = Number((await getDoc(doc(db, "fichas", id))).data()?.desgaste) || 0;
      if (select.value !== id) return;
      marcas.value = atual;
      comMarcas.set(id, atual);
      listar();
      salvar.disabled = false;
    } catch (error) {
      console.error("Falha ao abrir o desgaste", error);
      mensagem.textContent = "Não foi possível abrir a ficha.";
    }
  };
  salvar.onclick = async () => {
    const id = select.value, total = marcas.valueAsNumber;
    if (!id) return;
    if (!Number.isInteger(total) || total < 0 || total > 6) { mensagem.textContent = "Use de 0 a 6 marcas."; return; }
    salvar.disabled = true;
    try {
      await updateDoc(doc(db, "fichas", id), { desgaste:total || deleteField() });
      comMarcas.set(id, total);
      listar();
      mensagem.textContent = `✅ Armadura com ${total} ${total === 1 ? "marca" : "marcas"}: ${estadoDaArmadura(total).nome}.`;
    } catch (error) {
      console.error("Falha ao salvar o desgaste", error);
      mensagem.textContent = "Não foi possível salvar as marcas.";
    } finally { salvar.disabled = false; }
  };
}
