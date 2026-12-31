import { confirmarPontos } from "./subida-nivel.js?v=confirmar1";
import { atributosBase, recursosDaFicha, totalDistribuido } from "./ficha-base.js?v=int1";
import { FASES, caesDaFicha, fotoDaFase } from "./inuzuka-cao.js?v=cao2";
import { prepareAvatar } from "./perfil-ficha.js?v=submundo1";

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
  if (esperaAlfa) return "Para passar do Rank A, o cão precisa ser Alfa.";
  return proxima ? `Próxima evolução em ${dia(proxima)}.` : "O cão chegou ao Rank S, a última fase.";
}

// salvar(campos) grava só os campos alterados ({ "caoInuzuka.nome": valor }); registro() é a data do servidor.
export function renderCaes(panel, userData, salvar, registro) {
  const caes = caesDaFicha(userData);
  panel.hidden = !caes.length;
  document.getElementById("inuzuka-caes").replaceChildren(
    ...caes.map((item, indice) => cartao(item, indice)),
    ...caesDaFicha(userData, { bloqueados: true }).map((item, indice) => trancado(item, caes.length + indice)));

  // Cão que já tinha nome antes da contagem automática: começa a contar agora.
  for (const { campo, cao } of caes) {
    if (!cao.nome || cao.desde) continue;
    userData[campo] = { ...cao, desde: new Date() };
    salvar({ [`${campo}.desde`]: registro() })
      .then(() => renderCaes(panel, userData, salvar, registro))
      .catch(error => { userData[campo] = cao; console.error("Falha ao registrar o cão Inuzuka", error); });
  }

  // Ficha que o nível ainda não abriu: o mesmo formato, sem nada para mexer.
  function trancado({ nivelMinimo }, indice) {
    return el("article", { className: "inuzuka-cao-cartao trancado" },
      el("h3", { textContent: `🔒 ${indice + 1}º cão` }),
      el("p", { textContent: `Bloqueado até o nível ${nivelMinimo}. Você está no nível ${Number(userData.nivel) || 1}.` }),
      el("div", { className: "inuzuka-cao-previa", ariaHidden: "true" },
        el("div", { className: "inuzuka-cao-atual" }, retrato(null), el("p", { textContent: "Nome, Rank e atributos do segundo cão" })),
        el("div", { className: "inuzuka-cao-fases" }, ...FASES.map(({ nome }) =>
          el("div", { className: "inuzuka-cao-fase" }, el("span", { textContent: nome }), retrato(null))))));
  }

  function cartao({ campo, cao, nome, rank, fase, pontos, teto, foto, evolucao, atributos, recursos }, indice) {
    const status = el("p", { className: "inuzuka-cao-status" });
    status.setAttribute("role", "status");
    const usados = totalDistribuido(atributos);
    const atual = el("div", { className: "inuzuka-cao-atual" }, retrato(foto, "Aparência atual do cão"),
      el("p", {}, el("strong", { textContent: "Rank: " }), `${rank} · ${usados} de ${pontos} pontos próprios${cao.atributos ? "" : " · sugestão automática"}`));

    const andamento = el("p", { textContent: textoDaEvolucao(cao, evolucao) });

    const alfa = el("div", { className: "inuzuka-cao-alfa" });
    const mostrarAlfa = () => {
      const dados = userData[campo] ?? {};
      if (dados.alfa === true) return alfa.replaceChildren(el("p", { textContent: "⭐ Cão Alfa: pode passar do Rank A." }));
      if (dados.alfaPedido) return alfa.replaceChildren(el("p", { textContent: "⏳ Pedido de Alfa enviado. A ADM vai avaliar." }));
      const pedir = el("button", { type: "button", textContent: "Pedir Alfa", disabled: !dados.desde });
      pedir.onclick = async () => {
        pedir.disabled = true;
        try {
          await salvar({ [`${campo}.alfaPedido`]: registro() });
          userData[campo] = { ...userData[campo], alfaPedido: new Date() };
          mostrarAlfa();
        } catch (error) {
          console.error("Falha ao pedir o Alfa", error);
          status.textContent = "Não foi possível enviar o pedido. Tente novamente.";
          pedir.disabled = false;
        }
      };
      alfa.replaceChildren(pedir, el("p", { textContent: dados.desde
        ? "Sem ser Alfa, o cão para no Rank A. O pedido vai para a ADM."
        : "Salve o nome do cão para poder pedir o Alfa." }));
    };
    mostrarAlfa();

    // O primeiro nome salvo registra o cão: é dessa data que o Rank conta.
    const guardar = async (subcampo, valor) => {
      const registrar = subcampo === "nome" && !userData[campo]?.desde;
      await salvar({ [`${campo}.${subcampo}`]: valor, ...(registrar && { [`${campo}.desde`]: registro() }) });
      const dados = userData[campo] = { ...userData[campo], ...(registrar && { desde: new Date() }) };
      const [chave, fase] = subcampo.split(".");
      dados[chave] = fase ? { ...dados[chave], [fase]: valor } : valor;
      const novo = caesDaFicha(userData).find(outro => outro.campo === campo);
      andamento.textContent = textoDaEvolucao(novo.cao, novo.evolucao);
      if (registrar) mostrarAlfa();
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

    const campos = Object.entries(atributosBase).map(([id, label]) => {
      const campoPontos = el("input", {
        type: "number", min: cao.atributos?.[id] ?? 0, max: teto, step: 1, value: atributos[id],
        id: `${campo}-${id}`, disabled: true
      });
      return { id, label, campoPontos };
    });
    const linhas = el("tbody", {}, ...campos.map(({ label, campoPontos }) =>
      el("tr", {}, el("th", { scope: "row" }, el("label", { htmlFor: campoPontos.id, textContent: label })),
        el("td", {}, campoPontos))));
    const tabela = el("table", { className: "base-attributes-table" }, el("caption", { textContent: "Atributos do cão" }),
      el("thead", {}, el("tr", {}, el("th", { scope: "col", textContent: "Atributo" }), el("th", { scope: "col", textContent: "Pontos" }))), linhas);
    const listaRecursos = el("dl", { className: "base-resources", ariaLabel: "Recursos derivados do cão" },
      ...Object.entries(recursos).map(([chave, valor]) => el("div", {}, el("dt", { textContent: chave }), el("dd", { textContent: valor }))));

    const editar = el("button", { type: "button", textContent: "Distribuir pontos" });
    const salvarPontos = el("button", { type: "button", textContent: "Salvar pontos", hidden: true });
    const cancelar = el("button", { type: "button", textContent: "Cancelar", hidden: true });
    const saldo = el("p", { ariaLive: "polite" });
    const controles = el("div", { className: "inuzuka-cao-alfa" }, editar, salvarPontos, cancelar);
    const rascunho = () => Object.fromEntries(campos.map(({ id, campoPontos }) => [id, campoPontos.valueAsNumber]));
    const atualizar = () => {
      const valores = rascunho();
      const livres = pontos - totalDistribuido(valores);
      const validos = campos.every(({ campoPontos }) => campoPontos.value !== "" && campoPontos.validity.valid);
      const minimo = cao.atributos ? usados : 0;
      salvarPontos.disabled = !validos || livres < 0 || pontos - livres <= minimo;
      saldo.textContent = !validos ? "Confira os limites de cada atributo."
        : livres < 0 ? `Retire ${-livres} ponto(s) para respeitar o limite.`
        : `${livres} de ${pontos} pontos livres · Máximo por atributo ${teto}.`;
      if (validos) {
        const previa = recursosDaFicha(valores, { nivel: userData.nivel });
        const resultados = listaRecursos.querySelectorAll("dd");
        Object.values(previa).forEach((valor, indice) => { resultados[indice].textContent = valor; });
      }
    };
    for (const { campoPontos } of campos) campoPontos.oninput = atualizar;
    editar.onclick = () => {
      editar.hidden = true;
      salvarPontos.hidden = cancelar.hidden = false;
      for (const { campoPontos } of campos) campoPontos.disabled = false;
      atualizar();
      campos[0].campoPontos.focus();
    };
    cancelar.onclick = () => {
      for (const { id, campoPontos } of campos) {
        campoPontos.value = atributos[id];
        campoPontos.disabled = true;
      }
      atualizar();
      saldo.textContent = "";
      salvarPontos.hidden = cancelar.hidden = true;
      editar.hidden = false;
    };
    salvarPontos.onclick = async () => {
      const valores = rascunho();
      if (salvarPontos.disabled || !await confirmarPontos(cao.atributos, valores, pontos)) return;
      salvarPontos.disabled = cancelar.disabled = true;
      for (const { campoPontos } of campos) campoPontos.disabled = true;
      try {
        await guardar("atributos", valores);
        renderCaes(panel, userData, salvar, registro);
        document.getElementById(`${campo}-for`).closest("article").querySelector(".inuzuka-cao-status").textContent = "Pontos salvos.";
      } catch (error) {
        console.error("Falha ao salvar atributos do cão", error);
        cancelar.disabled = false;
        editar.onclick();
        saldo.textContent = "Não foi possível salvar. Atualize a ficha e confira os pontos disponíveis.";
      }
    };
    editar.hidden = !teto || Boolean(cao.atributos && usados >= Math.min(pontos, teto * campos.length));

    return el("article", { className: "inuzuka-cao-cartao" },
      el("h3", { textContent: `${indice + 1}º cão` }),
      atual, andamento, alfa, el("label", { htmlFor: input.id, textContent: "Nome do cão" }),
      el("div", { className: "inuzuka-cao-name" }, input, botao),
      el("p", { textContent: "Aparências (JPG ou PNG): cadastre as quatro quando quiser. A foto troca sozinha quando o cão muda de fase." }),
      fases, status, tabela, saldo, controles, listaRecursos);
  }
}
