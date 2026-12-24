import { atributosBase } from "./ficha-base.js";
import { FASES, caesDaFicha, fotoDaFase } from "./inuzuka-cao.js?v=3";
import { prepareAvatar } from "./perfil-ficha.js?v=caes1";

const el = (tag, props = {}, ...filhos) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...filhos);
  return node;
};

const retrato = (foto, alt) => foto
  ? el("img", { className: "profile-avatar", src: foto, alt })
  : el("span", { className: "profile-avatar", textContent: "🐾", ariaHidden: "true" });

const dia = ms => new Date(ms).toLocaleDateString("pt-BR");

function textoDaEvolucao(cao, { proxima, esperaAlfa }) {
  if (!cao.desde) return "Salve o nome para registrar o cão: a contagem do Rank começa nesse dia.";
  if (esperaAlfa) return "Para passar do Rank A, o cão precisa do check de Alfa, dado pela ADM.";
  return proxima ? `Próxima evolução em ${dia(proxima)}.` : "O cão chegou à última fase.";
}

// salvar(campos) grava só os campos alterados ({ "caoInuzuka.nome": valor }); registro() é a data do servidor.
export function renderCaes(panel, userData, salvar, registro) {
  const caes = caesDaFicha(userData);
  panel.hidden = !caes.length;
  document.getElementById("inuzuka-caes").replaceChildren(...caes.map((item, indice) => cartao(item, indice, caes.length)));

  // Cão que já tinha nome antes da contagem automática: começa a contar agora.
  for (const { campo, cao } of caes) {
    if (!cao.nome || cao.desde) continue;
    userData[campo] = { ...cao, desde: new Date() };
    salvar({ [`${campo}.desde`]: registro() })
      .then(() => renderCaes(panel, userData, salvar, registro))
      .catch(error => { userData[campo] = cao; console.error("Falha ao registrar o cão Inuzuka", error); });
  }

  function cartao({ campo, cao, nome, rank, fase, foto, evolucao, atributos, recursos }, indice, total) {
    const status = el("p", { className: "inuzuka-cao-status" });
    status.setAttribute("role", "status");
    const atual = el("div", { className: "inuzuka-cao-atual" }, retrato(foto, "Aparência atual do cão"),
      el("p", {}, el("strong", { textContent: "Rank: " }), `${rank} · ${fase.nome} dos atributos do shinobi`));

    const andamento = el("p", { textContent: textoDaEvolucao(cao, evolucao) });

    // O primeiro nome salvo registra o cão: é dessa data que o Rank conta.
    const guardar = async (subcampo, valor) => {
      const registrar = subcampo === "nome" && !userData[campo]?.desde;
      await salvar({ [`${campo}.${subcampo}`]: valor, ...(registrar && { [`${campo}.desde`]: registro() }) });
      const dados = userData[campo] = { ...userData[campo], ...(registrar && { desde: new Date() }) };
      const novo = caesDaFicha(userData).find(outro => outro.campo === campo);
      andamento.textContent = textoDaEvolucao(novo.cao, novo.evolucao);
      const [chave, fase] = subcampo.split(".");
      dados[chave] = fase ? { ...dados[chave], [fase]: valor } : valor;
    };

    const input = el("input", { id: `${campo}-nome`, maxLength: 60, placeholder: "Nome do filhote", value: nome });
    const botao = el("button", { type: "button", textContent: "Salvar nome" });
    botao.onclick = async () => {
      const valor = input.value.trim();
      if (!valor) { status.textContent = "Digite o nome do cão."; return; }
      botao.disabled = true;
      try {
        await guardar("nome", valor);
        status.textContent = "Nome salvo na ficha.";
      } catch (error) {
        console.error("Falha ao salvar cão Inuzuka", error);
        status.textContent = "Não foi possível salvar. Tente novamente.";
      } finally { botao.disabled = false; }
    };

    const fases = el("div", { className: "inuzuka-cao-fases" }, ...FASES.map(({ id, nome: nomeFase }) => {
      const quadro = el("div", {}, retrato(fotoDaFase(cao, id), `Aparência em ${nomeFase}`));
      const arquivo = el("input", { type: "file", id: `${campo}-${id}`, accept: "image/jpeg,image/png,.jpg,.jpeg,.png" });
      arquivo.onchange = async () => {
        const file = arquivo.files[0];
        if (!file) return;
        arquivo.disabled = true;
        status.textContent = "Salvando foto…";
        try {
          await guardar(`fotos.${id}`, await prepareAvatar(file));
          const novo = caesDaFicha(userData).find(outro => outro.campo === campo);
          quadro.replaceChildren(retrato(fotoDaFase(novo.cao, id), `Aparência em ${nomeFase}`));
          atual.firstChild.replaceWith(retrato(novo.foto, "Aparência atual do cão"));
          status.textContent = `Aparência de ${nomeFase} salva.`;
        } catch (error) {
          console.error("Falha ao salvar foto do cão", error);
          status.textContent = error.code ? "Não foi possível salvar a foto." : error.message;
        } finally {
          arquivo.value = "";
          arquivo.disabled = false;
        }
      };
      return el("div", { className: `inuzuka-cao-fase${id === fase.id ? " atual" : ""}` },
        el("label", { htmlFor: arquivo.id, textContent: id === fase.id ? `${nomeFase} (atual)` : nomeFase }), quadro, arquivo);
    }));

    const linhas = el("tbody", {}, ...Object.entries(atributosBase).map(([id, label]) =>
      el("tr", {}, el("th", { scope: "row", textContent: label }), el("td", { textContent: atributos[id] }))));
    const tabela = el("table", { className: "base-attributes-table" }, el("caption", { textContent: "Atributos do cão" }),
      el("thead", {}, el("tr", {}, el("th", { scope: "col", textContent: "Atributo" }), el("th", { scope: "col", textContent: "Pontos" }))), linhas);
    const listaRecursos = el("dl", { className: "base-resources", ariaLabel: "Recursos derivados do cão" },
      ...Object.entries(recursos).map(([chave, valor]) => el("div", {}, el("dt", { textContent: chave }), el("dd", { textContent: valor }))));

    return el("article", { className: "inuzuka-cao-cartao" },
      ...(total > 1 ? [el("h3", { textContent: `${indice + 1}º cão` })] : []),
      atual, andamento, el("label", { htmlFor: input.id, textContent: "Nome do cão" }),
      el("div", { className: "inuzuka-cao-name" }, input, botao),
      el("p", { textContent: "Aparências (JPG ou PNG): cadastre as quatro quando quiser. A foto troca sozinha quando o cão muda de fase." }),
      fases, status, tabela, listaRecursos);
  }
}
