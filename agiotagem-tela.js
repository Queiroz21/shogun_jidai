// Parte "Agiotagem" da página do submundo: pedir, receber ofertas, emprestar, pagar, e a lista dos chefões das gangues.
import { ryous } from "./economia-exploracao.js?v=caixas1";
import { fichasAtivas } from "./fichas-ativas.js?v=1";
import { stockEntries } from "./estoque-vila.js?v=ap1";
import { FAMA, RANKS } from "./fama-regras.js?v=1";
import { AGIOTAGEM, ESTADOS, cacadorPendente, caloteEm, devido, diasAtrasado, encerrado, fechaEm, jurosDe, tetoDe, topAgiotas, venceEm } from "./agiotagem-regras.js?v=1";
import { aceitar, cancelar, colocarAPremio, conferir, darPrazo, meusEmprestimos, ofertar, pedir, perdoar, podeSair, quitar, retirarOferta, sair } from "./agiotagem.js?v=1";

const byId = id => document.getElementById(id);
const RANKS_COM_ITEM = ["E", "D", "C", "B", "A", "S", "SS"];

// "ferramentas": o que a página do submundo já tem pronto (el, botao, perguntar, agir, quando).
export function criarAgiotagem({ el, botao, perguntar, agir, quando }) {
  let ativa = null, pontos = 0, bolsa = [], agiotas = [], emprestimos = [];
  const plural = dias => `${dias} ${dias === 1 ? "dia" : "dias"}`;
  const campo = (texto, controle) => el("label", {}, texto, controle);
  const doItem = item => `1 ${item.nome} (rank ${item.rank})`;

  // Um contrato de captura por vez; se ele acabar sem captura, dá para pôr outro.
  const procurado = ({ contrato, cacadorId }) => !cacadorId && ["aberto", "aceito", "entregue", "disputa"].includes(contrato?.estado);

  function cartao(emprestimo, acoes, extra = []) {
    const { id, lado, estado, valor, dias, motivo, juros, item, devedorNick, credorNick, garantia, garantiaOferta, garantiaPara, garantiaSaiu, divida, pago, inicioEm, cacada, cacadorId, cacadorNick, paraCacador } = emprestimo;
    const atraso = estado === "ativo" ? diasAtrasado(emprestimo) : 0, total = estado === "ativo" ? devido(emprestimo) : 0;
    const fatos = [
      lado !== "devedor" && ["Quem pede", devedorNick],
      lado !== "credor" && credorNick && ["Agiota", credorNick],
      ["Emprestado", ryous(valor)],
      inicioEm && ["Juros", ryous(juros) + (item ? ` + ${doItem(item)}` : "")],
      estado === "aberto" ? ["Prazo pedido", plural(dias)] : estado === "ativo" && ["Pagar até", quando(venceEm(emprestimo))],
      estado === "aberto" && garantiaOferta && ["Garantia oferecida", doItem(garantiaOferta)],
      garantia && !garantiaSaiu && !encerrado(emprestimo) && ["Garantia presa", garantia.nome || garantia.name],
      estado === "ativo" && ["Total hoje", item ? `${ryous(devido(emprestimo, true))} + o item, ou ${ryous(total)}` : ryous(total)],
      ["calote", "calote_pago"].includes(estado) && ["Dívida", `${ryous(pago)} pagos de ${ryous(divida)}`],
      cacada && !encerrado(emprestimo) && ["Recompensa da dívida", cacadorId ? `${ryous(paraCacador)} de ${ryous(cacada.parte)} para ${cacadorNick}` : ryous(cacada.parte)],
      ["Situação", ESTADOS[estado] + (procurado(emprestimo) ? ", a prêmio" : "")]
    ].filter(Boolean);
    const recados = [
      motivo && `Motivo: ${motivo}`,
      estado === "aberto" && `Fecha sozinho em ${quando(fechaEm(emprestimo))}.`,
      atraso && `Atrasado há ${plural(atraso)}. Vira calote em ${quando(caloteEm(emprestimo))}.`,
      estado === "calote" && (lado === "devedor" ? "O site desconta os ryous da sua ficha até quitar." : "O site desconta os ryous da ficha de quem deve até quitar."),
      garantiaPara === lado && garantia && !garantiaSaiu && "A garantia entra na sua bolsa na próxima visita."
    ].filter(Boolean);
    const card = el("article", { className:"contrato" },
      el("header", {}, el("h3", { textContent:lado === "devedor" ? "Meu empréstimo" : lado === "credor" ? `Emprestei a ${devedorNick}` : lado === "cacador" ? `Capturei ${devedorNick}` : `Pedido de ${devedorNick}` }), el("span", { textContent:ryous(valor) })),
      el("dl", {}, ...fatos.flatMap(([nome, texto]) => [el("dt", { textContent:nome }), el("dd", { textContent:texto })])),
      ...recados.map(textContent => el("p", { textContent })), ...extra,
      acoes.length ? el("div", { className:"acoes" }, ...acoes) : null);
    card.dataset.estado = estado;
    card.dataset.emprestimo = id;
    return card;
  }

  // ---------- Quem deve ----------
  function cartaoDaOferta(emprestimo, oferta) {
    const { valor } = emprestimo, { credorNick, taxa, juros, item, garantia } = oferta, total = valor + juros;
    return el("li", {}, el("strong", { textContent:credorNick }),
      el("span", { textContent:`Taxa de ${taxa}%${item ? ` + ${doItem(item)}` : ""}` }),
      el("span", { textContent:`Você paga ${ryous(total)}${item ? ` + o item, ou ${ryous(total + item.valor)} sem ele` : ""}` }),
      el("span", { textContent:garantia ? `Prende ${doItem(emprestimo.garantiaOferta)}` : "Sem garantia" }),
      botao("Aceitar", async () => {
        if (!await perguntar(`Pegar ${ryous(valor)} com ${credorNick}?`, [
          `Você paga ${ryous(total)}${item ? ` e ${doItem(item)}` : ""} em até ${plural(emprestimo.dias)}.${item ? ` Se não entregar o item, paga mais ${ryous(item.valor)} no lugar dele.` : ""}`,
          ...(garantia ? [`${doItem(emprestimo.garantiaOferta)} sai da sua bolsa e só volta quando você pagar.`] : []),
          `Cada dia de atraso soma ${ryous(Math.floor(valor * AGIOTAGEM.multaPorDia / 100))}. Depois de ${plural(AGIOTAGEM.diasDeAtraso)} de atraso é calote: você perde ${AGIOTAGEM.calote} de Fama${garantia ? " e a garantia" : ""}, e o site desconta os ryous da ficha até quitar.`
        ], "Aceitar a oferta")) return "";
        await aceitar(emprestimo.id, oferta.credorId);
        return `${ryous(valor)} entraram na sua ficha. O prazo já está correndo.`;
      }));
  }
  const tirar = emprestimo => podeSair(emprestimo) ? [botao("Tirar da lista", async () => { await sair(emprestimo, ativa.id); return "Empréstimo tirado da lista."; })] : [];
  function doDevedor(emprestimo) {
    const { id, estado, item, credorNick, ofertas } = emprestimo;
    if (estado === "aberto") return cartao(emprestimo, [botao("Retirar o pedido", async () => {
      if (!await perguntar("Retirar o pedido?", ["As ofertas somem e o dinheiro volta para os agiotas."], "Retirar o pedido")) return "";
      await cancelar(id);
      return "Pedido retirado.";
    })], [ofertas.length ? el("ul", { className:"ofertas" }, ...ofertas.map(oferta => cartaoDaOferta(emprestimo, oferta))) : el("p", { textContent:"Nenhum agiota fez oferta ainda." })]);
    if (estado !== "ativo") return cartao(emprestimo, tirar(emprestimo));
    const pagar = (texto, bolsaId) => botao(texto, async () => {
      const total = devido(emprestimo, Boolean(bolsaId));
      if (!await perguntar(`Pagar ${credorNick}?`, [`${ryous(total)}${bolsaId ? ` e ${doItem(item)}` : ""} saem da sua ficha agora e a dívida acaba.`], "Pagar tudo")) return "";
      await quitar(id, bolsaId);
      return "Dívida quitada.";
    });
    const tenho = item && bolsa.find(({ nome, rank }) => nome === item.nome && rank === item.rank);
    return cartao(emprestimo, item ? [tenho ? pagar("Pagar com o item", tenho.partes[0].bolsaId) : null, pagar("Pagar só em ryous", "")].filter(Boolean) : [pagar("Pagar", "")],
      item && !tenho ? [el("p", { textContent:`Você não tem ${item.nome} na bolsa.` })] : []);
  }

  // ---------- Quem capturou ----------
  const doCacador = emprestimo => cartao(emprestimo, tirar(emprestimo), encerrado(emprestimo) ? [] : [el("p", { textContent:"A sua parte entra na ficha conforme a dívida é cobrada, antes da parte do agiota." })]);

  // ---------- Quem emprestou ----------
  async function premiar(emprestimo) {
    const { devedorNick } = emprestimo, divida = devido(emprestimo);
    const rank = el("select", {}, ...RANKS.map(nome => new Option(`Rank ${nome} · mínimo ${ryous(FAMA.premioMinimo[nome])}`, nome)));
    const premio = el("input", { type:"number", step:1, required:true, value:FAMA.premioMinimo.E }), parte = el("input", { type:"number", min:0, max:divida, step:1, required:true, value:Math.floor(divida / 2) });
    const dias = el("input", { type:"number", min:1, max:FAMA.diasMaximo, step:1, required:true, value:7 });
    const texto = el("textarea", { required:true, minLength:10, maxLength:300, rows:3, value:`Encontre ${devedorNick}, capture com vida e traga a prova em cena.` }), conta = el("p");
    const atualizar = () => {
      premio.min = FAMA.premioMinimo[rank.value];
      conta.textContent = `Quem capturar recebe ${ryous(premio.valueAsNumber || 0)} na hora e até ${ryous(parte.valueAsNumber || 0)} conforme a dívida for cobrada.`;
    };
    rank.addEventListener("change", () => { premio.value = FAMA.premioMinimo[rank.value]; atualizar(); });
    for (const controle of [premio, parte]) controle.addEventListener("input", atualizar);
    atualizar();
    if (!await perguntar(`Colocar ${devedorNick} a prêmio`, [`A dívida hoje é de ${ryous(divida)}. O contrato vai para o quadro do Submundo, aberto a todos.`,
      campo("Rank da caçada", rank), campo("Prêmio que sai da sua ficha agora", premio), campo("Parte da dívida para quem capturar", parte), campo("Dias para capturar", dias), campo("O que precisa ser feito", texto), conta,
      "Se a dívida for paga antes da captura, a parte da dívida deixa de existir e fica só o prêmio."], "Colocar a prêmio", true)) return "";
    const resto = parte.valueAsNumber;
    await colocarAPremio(emprestimo, { rank:rank.value, premio:premio.valueAsNumber, parte:resto, dias:dias.valueAsNumber,
      resumo:`${texto.value.trim()}${resto ? ` Além do prêmio, quem capturar recebe até ${ryous(resto)} da dívida, conforme ela for cobrada.` : ""}` });
    return `${devedorNick} está a prêmio. O contrato já aparece no quadro.`;
  }
  function doCredor(emprestimo) {
    const { id, estado, devedorNick, dias, garantia } = emprestimo;
    if (encerrado(emprestimo)) return cartao(emprestimo, tirar(emprestimo));
    return cartao(emprestimo, [
      estado === "ativo" && botao("Dar mais prazo", async () => {
        const mais = el("input", { type:"number", min:1, max:AGIOTAGEM.diasMaximo, step:1, value:3, required:true });
        if (!await perguntar("Dar mais prazo", ["O novo prazo vale na hora e apaga o atraso que ele cobrir.", campo("Dias a mais", mais)], "Dar o prazo")) return "";
        await darPrazo({ id, dias }, mais.valueAsNumber);
        return `${devedorNick} ganhou mais ${plural(mais.valueAsNumber)}.`;
      }),
      (estado === "calote" || diasAtrasado(emprestimo) > 0) && !emprestimo.cacadorId && !procurado(emprestimo) && botao("Colocar a prêmio", () => premiar(emprestimo)),
      !cacadorPendente(emprestimo) && botao("Perdoar", async () => {
        if (!await perguntar(`Perdoar ${devedorNick}?`, [`A dívida acaba agora e você não recebe o que falta.${garantia && estado === "ativo" ? " A garantia volta para quem pediu." : ""} Não dá para desfazer.`], "Perdoar a dívida", true)) return "";
        await perdoar(id);
        return "Dívida perdoada.";
      })
    ].filter(Boolean));
  }

  // ---------- Quem pode emprestar ----------
  function doConvidado(emprestimo) {
    const { id, valor, dias, devedorNick, garantiaOferta, minhaOferta } = emprestimo;
    if (minhaOferta) return cartao(emprestimo, [botao("Retirar a oferta", async () => { await retirarOferta(id, ativa.id); return `Oferta retirada. ${ryous(valor)} voltaram para a ficha.`; })],
      [el("p", {}, el("strong", { textContent:"Sua oferta: " }), `taxa de ${minhaOferta.taxa}%${minhaOferta.item ? ` + ${doItem(minhaOferta.item)}` : ""}${minhaOferta.garantia ? ", com a garantia" : ""}. ${ryous(valor)} estão presos.`)]);
    const falta = (ativa.ficha.ryous ?? 0) < valor;
    const fazer = botao(falta ? "Você não tem esse valor" : "Fazer oferta", async () => {
      const catalogo = [...new Map([...(await stockEntries()).values()].filter(({ nome, rank }) => nome && RANKS_COM_ITEM.includes(rank)).map(item => [item.nome, item])).values()];
      const taxa = el("input", { type:"number", min:0, max:AGIOTAGEM.taxaMaxima, step:1, value:20, required:true });
      const nomeItem = el("input", { autocomplete:"off", placeholder:"Opcional. Ex.: Barra D" }), valorItem = el("input", { type:"number", min:1, max:10000000, step:1 });
      nomeItem.setAttribute("list", "agi-itens");
      const lista = el("datalist", { id:"agi-itens" }, ...catalogo.map(({ nome, rank }) => new Option(`rank ${rank}`, nome)));
      const garantia = el("input", { type:"checkbox" }), conta = el("p"), campoValor = campo("Quanto vale em ryous, se não entregar o item", valorItem);
      const itemEscolhido = () => catalogo.find(({ nome }) => nome === nomeItem.value.trim());
      const atualizar = () => {
        const item = itemEscolhido();
        nomeItem.setCustomValidity(nomeItem.value.trim() && !item ? "Escolha um item da lista." : "");
        campoValor.hidden = !item;
        valorItem.required = Boolean(item);
        conta.textContent = taxa.checkValidity() ? `${devedorNick} vai pagar ${ryous(valor + jurosDe(valor, taxa.valueAsNumber))}${item ? ` + 1 ${item.nome}` : ""} em até ${plural(dias)}.` : `A taxa vai de 0 a ${AGIOTAGEM.taxaMaxima}%.`;
      };
      for (const controle of [taxa, nomeItem]) controle.addEventListener("input", atualizar);
      atualizar();
      if (!await perguntar(`Emprestar ${ryous(valor)} a ${devedorNick}`, [
        `O dinheiro sai da sua ficha agora e fica preso. Volta se ${devedorNick} não ficar com a sua oferta.`,
        campo("Taxa em %", taxa), campo("Cobrar também um item", nomeItem), lista, campoValor,
        garantiaOferta ? el("label", { className:"expedition-check" }, garantia, el("span", {}, `Exigir a garantia: ${doItem(garantiaOferta)}`)) : el("p", { textContent:"Quem pediu não ofereceu garantia." }),
        conta], "Prender o dinheiro e enviar")) return "";
      const item = itemEscolhido();
      await ofertar(id, { fichaId:ativa.id, taxa:taxa.valueAsNumber, garantia:garantia.checked, item:item ? { nome:item.nome, rank:item.rank, valor:valorItem.valueAsNumber } : null });
      return "Oferta enviada.";
    });
    fazer.disabled = falta;
    return cartao(emprestimo, [fazer, botao("Não quero emprestar", async () => { await sair(emprestimo, ativa.id); return "Pedido recusado."; })]);
  }

  // ---------- Pedir ----------
  const form = byId("agi-form"), valor = byId("agi-valor"), garantia = byId("agi-garantia");
  function mostrarPedido() {
    const teto = tetoDe(pontos), aberto = emprestimos.some(emprestimo => emprestimo.lado === "devedor" && !encerrado(emprestimo));
    const impede = ativa.ficha.progressionStatus === "legacy_frozen" ? "Ficha de legado não pede empréstimo." : !teto ? "Quem está Marcado não consegue empréstimo."
      : aberto ? "Você já tem um empréstimo aberto. Termine esse antes de pedir outro." : !agiotas.length ? "Nenhum agiota disponível agora." : "";
    form.hidden = Boolean(impede);
    byId("agi-limite").textContent = impede || `Com ${pontos} de Fama você pode pedir de ${ryous(AGIOTAGEM.minimo)} a ${ryous(teto)}.`;
    valor.max = teto;
    garantia.replaceChildren(new Option("Nenhuma", ""), ...bolsa.filter(({ rank }) => rank).map(item => new Option(`${item.nome} · rank ${item.rank}`, item.partes[0].bolsaId)));
    byId("agi-top").replaceChildren(...agiotas.map(({ nick, cla }) => el("li", {}, el("strong", { textContent:nick }), el("small", { textContent:cla || "Sem clã" }))));
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const dias = byId("agi-dias").valueAsNumber, motivo = byId("agi-motivo").value.trim(), item = bolsa.find(({ partes }) => partes[0].bolsaId === garantia.value);
    agir(event.submitter ?? byId("agi-enviar"), async () => {
      if (motivo.length < 3) throw new RangeError("Conte para que é o dinheiro.");
      if (!await perguntar(`Pedir ${ryous(valor.valueAsNumber)}?`, [`O pedido vai para ${agiotas.map(({ nick }) => nick).join(", ")}. Você escolhe entre as ofertas que chegarem em ${plural(AGIOTAGEM.diasAberto)}.`], "Enviar o pedido")) return "";
      await pedir({ fichaId:ativa.id, agiotas:agiotas.map(({ id }) => id), valor:valor.valueAsNumber, dias, motivo,
        garantia:item ? { bolsaId:item.partes[0].bolsaId, nome:item.nome, rank:item.rank } : null });
      form.reset();
      byId("agi-pedir").open = false;
      return "Pedido enviado. Você é avisado quando chegar uma oferta.";
    });
  });

  // ---------- Chefões ----------
  let chefoes = false;
  async function mostrarChefoes() {
    if (chefoes) return;
    chefoes = true;
    try {
      const lista = await (await fetch("data/chefoes-agiotas.json?v=1")).json();
      byId("agi-chefoes").replaceChildren(...lista.map(({ nome, bando, regiao, rank, taxa, teto, dias, garantia:pede, fala }) => el("article", { className:"contrato chefao" },
        el("header", {}, el("h4", { textContent:nome }), el("span", { textContent:`Rank ${rank}` })),
        el("p", {}, `${bando}, ${regiao}. `, el("em", { textContent:fala })),
        el("dl", {}, ...[["Taxa", `${taxa}%`], ["Empresta até", ryous(teto)], ["Prazo", plural(dias)], ["Garantia", pede ? "Exige um item" : "Não exige"]]
          .flatMap(([rotulo, texto]) => [el("dt", { textContent:rotulo }), el("dd", { textContent:texto })])),
        el("p", { className:"bloqueado", textContent:"🔒 Bloqueado por enquanto" }))));
    } catch (error) { chefoes = false; console.error(error); }
  }
  byId("agi-gangues").addEventListener("toggle", mostrarChefoes);

  const telas = { devedor:doDevedor, credor:doCredor, convidado:doConvidado, cacador:doCacador };
  const mostrar = (id, lados, vazio) => {
    const cartoes = emprestimos.filter(({ lado }) => lados.includes(lado)).map(emprestimo => telas[emprestimo.lado](emprestimo));
    byId(id).replaceChildren(...(cartoes.length ? cartoes : [el("p", { textContent:vazio })]));
  };
  return {
    // Só lê e resolve o que venceu. Devolve o que precisa ser dito na página.
    async ler(novaConta, ficha) {
      let lista = await meusEmprestimos(ficha.id);
      const { feito, tentou } = await conferir(lista, ficha.id, novaConta);
      if (tentou) lista = await meusEmprestimos(ficha.id);
      const top = topAgiotas(await fichasAtivas(), ficha.ids);
      return { lista, top, recado:feito.map(({ texto }) => texto).join(" ") };
    },
    mostrar({ lista, top }, dados) {
      ({ ativa, pontos, bolsa } = dados);
      emprestimos = lista;
      agiotas = top;
      mostrarPedido();
      mostrar("agi-meu", ["devedor"], "Você não deve nada a ninguém.");
      mostrar("agi-emprestar", ["convidado", "credor", "cacador"], "Ninguém pediu dinheiro a você. Os pedidos chegam para os 5 mais ricos.");
    }
  };
}
