// Janela da vila alheia: o que se vê de fora e o botão Espionar.
import { ALCANCE_KM, contratoEspiao, falta, forca, METODOS } from "./espionagem-regras.js?v=listas1";
import { gravarListas } from "./listas-vila.js?v=1";
import { lerTentativa, resultado, tentar } from "./espionagem.js?v=listas1";

const el = (tag, texto = "", classe = "") => Object.assign(document.createElement(tag), { textContent:texto, className:classe });
const sinal = valor => valor > 0 ? `+${valor}` : String(valor);
const hora = data => data.toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" });
const NOMES = { "portoes-fortificados":"Portões Fortificados", "muros-e-torres-de-vigia":"Muros e Torres de Vigia", "posto-de-sentinelas":"Posto de Sentinelas", "barreiras-sensoriais":"Barreiras Sensoriais" };

let vez = 0;
// { vila, icone, escala, territorio, uid, fichaId, ficha, rota, entrar(nivel, ate) }
export async function abrirVilaFechada(contexto) {
  const { vila, icone, escala, territorio, uid, fichaId, ficha, rota, entrar } = contexto;
  const minha = ++vez;
  const janela = document.getElementById("closed-village");
  document.getElementById("closed-village-icon").innerHTML = icone;
  document.getElementById("closed-village-name").textContent = vila.name;
  document.getElementById("closed-village-facts").textContent = [vila.clan || vila.cla, escala, territorio].filter(Boolean).join(" · ");
  const corpo = document.getElementById("closed-village-body");
  corpo.replaceChildren(el("p", "Olhando a vila…"));
  if (!janela.open) janela.showModal();
  try {
    const tentativa = await lerTentativa(vila.id, uid, fichaId);
    const visto = tentativa ? await resultado(vila.id, tentativa) : null;
    if (minha !== vez) return;
    corpo.replaceChildren();
    if (visto) mostrarResultado(corpo, contexto, tentativa, visto);
    else mostrarMetodos(corpo, contexto);
  } catch (error) {
    if (minha === vez) corpo.replaceChildren(el("p", "Não foi possível olhar a vila agora. Tente de novo.", "closed-village-error"));
    console.error(error);
  }

  function mostrarMetodos(corpo) {
    corpo.append(el("p", "Só quem é da vila ou foi convidado pelo líder vê por dentro."));
    corpo.append(el("h3", "Espionar"));
    if (!rota) corpo.append(el("p", `Você ainda não chegou aqui. É preciso uma rota sua, com a cena aprovada, que termine a até ${ALCANCE_KM} km da vila.`, "closed-village-warning"));
    const lista = el("div", "", "spy-methods");
    for (const [id, metodo] of Object.entries(METODOS)) {
      const motivo = falta(ficha, id);
      const botao = el("button", "", "spy-method");
      botao.type = "button";
      botao.dataset.metodo = id;
      botao.disabled = Boolean(motivo || !rota);
      const contrato = id === "animal" && contratoEspiao(ficha);
      botao.append(el("span", metodo.icone, "spy-icon"), el("b", contrato ? `${metodo.nome}: ${contrato.nome}` : metodo.nome),
        el("small", motivo || `Seu ${metodo.atributo} vale ${sinal(forca(ficha, id))} contra a Vigilância da vila.`));
      botao.addEventListener("click", () => espionar(id));
      lista.append(botao);
    }
    corpo.append(lista, el("p", "Você tem uma tentativa por vila a cada 24h. A vila pode perceber.", "map-hint"));
  }

  async function espionar(metodo) {
    if (!confirm(`Espionar ${vila.name}? Você só pode tentar de novo aqui daqui a 24h.`)) return;
    corpo.querySelectorAll("button").forEach(botao => { botao.disabled = true; });
    try {
      await tentar({ vila, uid, fichaId, ficha, metodo, rotaId:rota.id });
      await abrirVilaFechada(contexto);
    } catch (error) {
      console.error(error);
      corpo.append(el("p", "O banco recusou a tentativa. Recarregue a página e confira a rota e as perks.", "closed-village-error"));
    }
  }

  function mostrarResultado(corpo, _, tentativa, { nivel, defesas }) {
    if (!tentativa.destaFicha) {
      corpo.append(el("p", `Outra ficha da sua conta já espionou esta vila. Nova tentativa em ${hora(tentativa.ate)}.`));
      return;
    }
    const titulos = ["Você não descobriu nada", "Você viu as defesas de fora", "Você enxergou a vila por dentro", "Você descobriu tudo"];
    corpo.append(el("h3", titulos[nivel]));
    if (!nivel) corpo.append(el("p", "Ou a Vigilância é maior que a sua, ou uma barreira esconde a vila."));
    else {
      const externas = defesas.externas.map(id => NOMES[id]);
      corpo.append(el("p", `Vigilância ${defesas.vigilancia}. ${externas.length ? `À vista: ${externas.join(", ")}.` : "Nenhuma defesa à vista."}`));
    }
    if (nivel >= 2) {
      const botao = el("button", "Ver por dentro", "spy-enter");
      botao.type = "button";
      botao.addEventListener("click", () => { janela.close(); entrar(nivel, tentativa.ate); });
      corpo.append(botao);
    }
    corpo.append(el("p", nivel >= 2 ? `A visão dura até ${hora(tentativa.ate)}.` : `Nova tentativa em ${hora(tentativa.ate)}.`, "map-hint"));
  }
}
document.getElementById("close-closed-village").addEventListener("click", () => document.getElementById("closed-village").close());

// Convidados: quem não é da vila, mas o líder deixa ver por dentro.
export function mostrarConvidados(vila, podeEditar, acharFicha, meuNick) {
  const caixa = document.getElementById("region-guests");
  const ids = vila?.convidados ?? [], nicks = vila?.convidadosNicks ?? [];
  // Convites de antes desta marca ficam sem o nome de quem convidou.
  const por = ids.map((_, i) => vila.convidadosPor?.[i] ?? "");
  // A janela se redesenha sozinha quando o mapa atualiza: o nick que o líder está digitando não pode sumir.
  const antigo = caixa.dataset.vila === vila?.id ? caixa.querySelector("input") : null;
  const digitado = antigo?.value ?? "", digitando = !!antigo && antigo === document.activeElement;
  caixa.dataset.vila = vila?.id ?? "";
  caixa.hidden = !podeEditar;
  caixa.replaceChildren();
  if (!podeEditar) return;
  const mensagem = el("small");
  const salvar = async (novos, novosNicks, novosPor, texto) => {
    try {
      await gravarListas(vila, { convidados:novos, convidadosNicks:novosNicks, convidadosPor:novosPor });
      Object.assign(vila, { convidados:novos, convidadosNicks:novosNicks, convidadosPor:novosPor, listasGravadas:true });
      mostrarConvidados(vila, podeEditar, acharFicha, meuNick);
      caixa.querySelector(":scope > small:last-child").textContent = texto;
    } catch (error) { console.error(error); mensagem.textContent = "Não foi possível salvar. Tente de novo."; }
  };
  const lista = el("ul");
  ids.forEach((id, i) => {
    const linha = el("li", nicks[i] || "Jogador");
    if (por[i]) linha.append(el("small", `convite de ${por[i]}`));
    const tirar = el("button", "✕");
    tirar.type = "button";
    tirar.title = tirar.ariaLabel = `Tirar ${nicks[i] || "convidado"}`;
    tirar.addEventListener("click", () => salvar(ids.toSpliced(i, 1), nicks.toSpliced(i, 1), por.toSpliced(i, 1), `${nicks[i]} não vê mais a vila.`));
    linha.append(tirar);
    lista.append(linha);
  });
  const forma = el("form", "", "member-add");
  const campo = Object.assign(el("input"), { placeholder:"Nick de quem pode visitar", maxLength:40, autocomplete:"off", value:digitado });
  campo.setAttribute("aria-label", "Nick do convidado");
  forma.append(campo, el("button", "+ Convidar"));
  forma.addEventListener("submit", async evento => {
    evento.preventDefault();
    const nick = campo.value.trim();
    if (!nick) return;
    const achada = await acharFicha(nick).catch(() => null);
    if (!achada) { mensagem.textContent = `Não achei ninguém com o nick “${nick}”.`; return; }
    if (ids.includes(achada.id)) { mensagem.textContent = `${nick} já é convidado.`; return; }
    if (ids.length >= 40) { mensagem.textContent = "A vila já tem 40 convidados (limite)."; return; }
    campo.value = "";
    const naTela = caixa.querySelector("input");
    if (naTela) naTela.value = "";
    await salvar([...ids, achada.id], [...nicks, achada.nick], [...por, meuNick], `${achada.nick} agora pode ver a vila por dentro.`);
  });
  caixa.append(el("b", "👁 Convidados"), el("small", "Veem a vila por dentro sem fazer parte dela."), lista, forma, mensagem);
  if (digitando) campo.focus();
}
