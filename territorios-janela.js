// Janela do território de bandidos no mapa mundi: o que se vê de cada distância, o ataque e a parte do dono.
import { ALCANCE_KM, contratoEspiao, falta, forca, METODOS, nivelVisto } from "./espionagem-regras.js?v=revisao1";
import { fichasAtivas } from "./fichas-ativas.js?v=1";
import { lerFama, pontosDe } from "./fama.js?v=2";
import { adaptar, atacar, colher, desistir, guardarCena, largar, lerAtaque, podeColher } from "./territorios.js?v=revisao1";
import {
  chefeDe, colheitaDe, CORES, ENTRADAS, forcaAparente, inicioDaLuta, MELHORIAS, PADROES, passaEmSilencio, protegidoAte, recuoAte, situacao, textoDaCena, TERRITORIO, vigilanciaDe
} from "./territorios-regras.js?v=revisao1";

const el = (tag, props = {}, ...filhos) => {
  const no = Object.assign(document.createElement(tag), props);
  no.append(...filhos.filter(filho => filho != null && filho !== false));
  return no;
};
const botao = (texto, acao, className = "territory-button") => { const no = el("button", { type:"button", textContent:texto, className }); no.addEventListener("click", acao); return no; };
const sinal = valor => valor > 0 ? `+${valor}` : String(valor);
const hora = data => data.toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" });
const LINK = /^https:\/\/([a-z0-9-]+\.)?(facebook\.com|fb\.com|fb\.watch)\//;

const janela = el("dialog", { id:"territory-dialog" });
janela.setAttribute("aria-labelledby", "territory-name");
document.body.append(janela);

// A espionagem sai da conta entre a ficha e a Vigilância, sem sorteio e sem gravar nada. Vale nesta visita ao site.
const chaveEspiao = (lugar, fichaId) => `territorio-visto:${lugar.id}:${fichaId}`;
function espiado(lugar, registro, ficha, fichaId) {
  const metodo = sessionStorage.getItem(chaveEspiao(lugar, fichaId));
  if (!metodo || falta(ficha, metodo)) return null;
  const valor = forca(ficha, metodo), vigilancia = vigilanciaDe(lugar, registro);
  return { nivel:valor < vigilancia ? 0 : nivelVisto(valor, vigilancia), metodo };
}
// 0 de longe, 1 chegou perto, 2 guarda de fora, 3 mapa de dentro, 4 chefe e saque.
export function visao({ lugar, registro, ficha, fichaId, admin, rota }) {
  if (admin || registro?.fichaId === fichaId) return 4;
  if (!rota) return 0;
  return 1 + (espiado(lugar, registro, ficha, fichaId)?.nivel ?? 0);
}

let vez = 0;
// { lugar, estado, icone, ficha, fichaId, uid, admin, rota, entrar(), mudou() }
export async function abrirTerritorio(contexto) {
  const { lugar, estado, icone, ficha, fichaId, uid, admin, rota, entrar, mudou } = contexto, minha = ++vez;
  const registro = estado[lugar.id], padrao = PADROES[lugar.padrao], situa = situacao(registro), dono = registro?.fichaId ? registro : null, meu = dono?.fichaId === fichaId;
  const corpo = el("div", { className:"territory-body" }, el("p", { textContent:"Olhando o lugar…" })), aviso = el("p", { className:"territory-status" });
  aviso.setAttribute("role", "status");
  const simbolo = el("span"); simbolo.innerHTML = icone();
  const fechar = botao("×", () => janela.close(), "territory-close"); fechar.ariaLabel = "Fechar";
  janela.replaceChildren(el("header", {}, simbolo, el("div", {}, el("h2", { id:"territory-name", textContent:dono?.nome || lugar.nome }),
    el("p", { textContent:`${padrao.icone} ${padrao.nome} · ${lugar.regiao}` })), fechar), corpo, aviso);
  if (!janela.open) janela.showModal();

  const falhou = error => {
    console.error(error);
    aviso.textContent = error instanceof RangeError ? error.message : "O banco recusou. Recarregue a página e tente de novo.";
  };
  // Roda a ação com os botões travados e redesenha a janela com o estado novo do banco.
  const agir = (acao, texto) => async evento => {
    const alvo = evento?.currentTarget; if (alvo) alvo.disabled = true;
    try {
      const saida = await acao(), novo = await mudou();
      await abrirTerritorio({ ...contexto, estado:novo });
      janela.querySelector(".territory-status").textContent = typeof texto === "function" ? texto(saida) : texto;
    } catch (error) { falhou(error); if (alvo) alvo.disabled = false; }
  };

  let ataque;
  try { ataque = await lerAtaque(lugar.id); }
  catch (error) { if (minha === vez) corpo.replaceChildren(el("p", { textContent:"Não foi possível olhar o lugar agora. Tente de novo." })); return console.error(error); }
  if (minha !== vez) return;
  const aberto = ataque?.estado === "aberto" ? ataque : null, vejo = visao(contexto), visto = espiado(lugar, registro, ficha, fichaId);
  corpo.replaceChildren(el("p", { textContent:padrao.entrada }), fatos());
  if (aberto) corpo.append(ataqueAberto());
  if (vejo >= 3) corpo.append(botao("Ver por dentro", () => { janela.close(); entrar(); }, "territory-button principal"));
  if (meu) corpo.append(parteDoDono());
  else {
    if (!admin && vejo < 4) corpo.append(espionar());
    if (!aberto) corpo.append(await parteDoAtaque());
  }

  function fatos() {
    const linhas = [["Quem manda", situa === "limpo" ? "Ninguém: o lugar foi limpo" : chefeDe(lugar, registro)], ["Rende", padrao.rende]];
    if (vejo >= 1) linhas.push(["Força", vejo >= 2 ? `Rank ${lugar.rank}` : `Parece ${forcaAparente(lugar.rank)}`]);
    if (vejo >= 2) linhas.push(["Vigilância", String(vigilanciaDe(lugar, registro))], ["Perigo", padrao.perigo]);
    if (vejo >= 4) linhas.push(["Itens", Object.values(lugar.itens).map(({ nome }) => nome).join(", ") || "Ryous"]);
    if (vejo >= 4 && dono) linhas.push(["Melhorias", dono.melhorias.map(id => MELHORIAS[id].nome).join(", ") || "Nenhuma"]);
    if (situa === "limpo") linhas.push(["Bandidos voltam", hora(registro.limpoAte.toDate())]);
    const protegido = protegidoAte(registro);
    if (protegido) linhas.push(["Protegido até", hora(protegido)]);
    return el("dl", {}, ...linhas.map(([nome, valor]) => el("div", {}, el("dt", { textContent:nome }), el("dd", { textContent:valor }))));
  }

  function ataqueAberto() {
    const caixa = el("section", { className:"territory-attack" }, el("h3", { textContent:"⚔ Ataque em andamento" }),
      el("p", { textContent:`Grupo: ${aberto.grupo.map(({ nick }) => nick).join(", ")}.${aberto.donoId ? ` O dono pode montar a defesa até ${hora(inicioDaLuta(aberto))}.` : ""}` }));
    const doGrupo = aberto.uid === uid || aberto.grupo.some(({ id }) => id === fichaId);
    if (doGrupo || meu || admin) {
      const texto = el("textarea", { readOnly:true, rows:9, value:textoDaCena(lugar, registro, aberto) }); texto.ariaLabel = "Texto da cena";
      caixa.append(texto, botao("Copiar o texto da cena", async () => {
        try { await navigator.clipboard.writeText(texto.value); } catch { texto.select(); document.execCommand("copy"); }
        aviso.textContent = "Texto copiado. Cole no Facebook para abrir a cena.";
      }));
    }
    if (aberto.cena) caixa.append(el("p", {}, el("a", { href:aberto.cena, target:"_blank", rel:"noopener noreferrer", textContent:"Ver a cena no Facebook" })));
    if (aberto.uid === uid) {
      const link = el("input", { type:"url", placeholder:"https://www.facebook.com/...", value:aberto.cena, maxLength:500 }); link.ariaLabel = "Link da cena no Facebook";
      caixa.append(el("div", { className:"territory-row" }, link, botao("Guardar o link", agir(() => {
        if (!LINK.test(link.value.trim())) throw new RangeError("Cole o link da cena no Facebook.");
        return guardarCena(lugar.id, link.value.trim());
      }, "Link guardado. Quando a cena acabar, a ADM decide o resultado."))),
      botao("Desistir do ataque", evento => { if (confirm("Desistir deste ataque?")) agir(() => desistir(lugar.id), "Ataque cancelado.")(evento); }, "territory-link"));
    }
    return caixa;
  }

  function espionar() {
    const caixa = el("section", {}, el("h3", { textContent:"Espionar" }));
    if (!rota) { caixa.append(el("p", { textContent:`Você ainda não chegou aqui. É preciso uma rota sua, com a cena aprovada, que termine a até ${ALCANCE_KM} km.` })); return caixa; }
    if (visto) caixa.append(el("p", { textContent:["Você não descobriu nada: a Vigilância é maior que a sua.", "Você viu a guarda de fora.", "Você enxergou o lugar por dentro.", "Você descobriu tudo, até o chefe e o que há para levar."][visto.nivel] }));
    const metodos = el("div", { className:"spy-methods" });
    for (const [id, metodo] of Object.entries(METODOS)) {
      const motivo = falta(ficha, id), contrato = id === "animal" && contratoEspiao(ficha);
      const opcao = botao("", () => { sessionStorage.setItem(chaveEspiao(lugar, fichaId), id); abrirTerritorio(contexto); }, "spy-method");
      opcao.dataset.metodo = id; opcao.disabled = Boolean(motivo);
      opcao.append(el("span", { className:"spy-icon", textContent:metodo.icone }), el("b", { textContent:contrato ? `${metodo.nome}: ${contrato.nome}` : metodo.nome }),
        el("small", { textContent:motivo || `Seu ${metodo.atributo} vale ${sinal(forca(ficha, id))} contra a Vigilância do lugar.` }));
      metodos.append(opcao);
    }
    caixa.append(metodos);
    return caixa;
  }

  async function parteDoAtaque() {
    const caixa = el("section", {}, el("h3", { textContent:"Atacar" })), protegido = protegidoAte(registro), recuo = recuoAte(estado, lugar.id, fichaId);
    const impede = situa === "limpo" ? "Não há ninguém para enfrentar até os bandidos voltarem."
      : protegido ? `O lugar está protegido até ${hora(protegido)}.` : recuo ? `Seu grupo perdeu aqui. Dá para tentar de novo em ${hora(recuo)}.`
      : !rota ? "Chegue aqui por uma rota com a cena aprovada para poder atacar." : "";
    if (impede) { caixa.append(el("p", { textContent:impede })); return caixa; }
    const fama = pontosDe(await lerFama(fichaId), ficha), ativas = await fichasAtivas({ precisa:fichaId });
    const junto = new Set(rota.travelers);
    const grupo = [{ id:fichaId, nick:ficha.nick }], membros = el("ul", { className:"territory-party" });
    const campo = el("input", { placeholder:"Nick de quem vai junto", maxLength:40, autocomplete:"off" }); campo.setAttribute("list", "territory-nicks"); campo.ariaLabel = "Nick de quem vai junto";
    const opcoes = el("datalist", { id:"territory-nicks" }, ...ativas.filter(({ id }) => id !== fichaId && id !== dono?.fichaId).map(({ nick }) => el("option", { value:nick })));
    const desenhar = () => membros.replaceChildren(...grupo.map((pessoa, i) => el("li", {}, pessoa.nick, i > 0 && !junto.has(pessoa.id) && el("small", { textContent:" · veio por outra rota, a ADM confere" }),
      i > 0 && botao("Tirar", () => { grupo.splice(i, 1); desenhar(); }, "territory-link"))));
    const somar = () => {
      const achada = ativas.find(({ nick }) => nick.trim().toLowerCase() === campo.value.trim().toLowerCase());
      if (!achada) return aviso.textContent = `Não achei ninguém com o nick “${campo.value.trim()}”.`;
      if (achada.id === dono?.fichaId) return aviso.textContent = "Essa pessoa é a dona do lugar.";
      if (grupo.some(({ id }) => id === achada.id)) return aviso.textContent = `${achada.nick} já está no grupo.`;
      if (grupo.length >= TERRITORIO.grupo) return aviso.textContent = `O grupo vai até ${TERRITORIO.grupo} pessoas.`;
      grupo.push({ id:achada.id, nick:achada.nick }); campo.value = ""; aviso.textContent = ""; desenhar();
    };
    ativas.filter(({ id }) => junto.has(id) && id !== fichaId && id !== dono?.fichaId).slice(0, TERRITORIO.grupo - 1).forEach(({ id, nick }) => grupo.push({ id, nick }));
    desenhar();
    const entradas = el("div", { className:"spy-methods" }, ...Object.entries(ENTRADAS).map(([id, entrada]) => {
      const pode = id !== "desafio" || fama >= TERRITORIO.desafioFama;
      const opcao = el("input", { type:"radio", name:"territory-entry", value:id, disabled:!pode, checked:id === "forca" });
      return el("label", { className:"territory-entry" }, opcao, el("b", { textContent:`${entrada.icone} ${entrada.nome}` }), el("small", { textContent:pode ? entrada.ajuda : `${entrada.ajuda} Você tem ${fama}.` }));
    }));
    caixa.append(el("p", { textContent:dono ? `O lugar tem dono: ${dono.nick} terá ${TERRITORIO.avisoHoras}h para montar a defesa.` : "Monte o grupo e escolha como entrar. O site monta a ficha do ataque, com os guardas, e o grupo escreve a cena." }),
      membros, el("div", { className:"territory-row" }, campo, opcoes, botao("Juntar ao grupo", somar)), entradas,
      botao("Atacar", evento => {
        const entrada = entradas.querySelector("input:checked").value;
        if (!confirm(`Atacar ${dono?.nome || lugar.nome} com ${grupo.length} pessoa(s)?`)) return;
        agir(async () => {
          const silencioso = entrada === "silencio" && passaEmSilencio(await fichasDoGrupo(grupo), vigilanciaDe(lugar, registro));
          return atacar({ lugar, registro, uid, ficha:{ id:fichaId, nick:ficha.nick }, grupo, rotaId:rota.id, entrada, silencioso });
        }, "Ataque marcado. Copie o texto e abra a cena no Facebook.")(evento);
      }, "territory-button principal"));
    return caixa;
  }

  function parteDoDono() {
    const { fama, itens, quantidade, ryous } = colheitaDe(registro), caixa = el("section", {}, el("h3", { textContent:"Seu território" })), pode = podeColher(registro);
    const escolha = el("select", {}, ...Object.entries(itens).map(([id, { nome }]) => new Option(nome, id))); escolha.ariaLabel = "O que recolher";
    caixa.append(el("p", { textContent:pode ? `Para recolher: +${fama} de Fama e ${quantidade ? `${quantidade} un. do item escolhido` : `${ryous.toLocaleString("pt-BR")} ryous`}.` : "A semana já foi recolhida. Tem mais a partir de segunda-feira." }));
    if (pode) caixa.append(el("div", { className:"territory-row" }, quantidade > 0 && escolha,
      botao("Recolher", agir(() => colher(lugar, { fichaId, itemId:escolha.value, autor:uid }), ({ texto }) => `Recolhido: ${texto}.`), "territory-button principal")));
    const nome = el("input", { value:registro.nome, minLength:3, maxLength:60 }); nome.ariaLabel = "Nome do lugar";
    const cor = el("select", {}, ...Object.keys(CORES).map(id => new Option(id[0].toUpperCase() + id.slice(1), id, false, id === registro.cor))); cor.ariaLabel = "Cor da bandeira";
    const obras = el("div", { className:"spy-methods" }, ...Object.entries(MELHORIAS).map(([id, melhoria]) => el("label", { className:"territory-entry" },
      el("input", { type:"checkbox", value:id, checked:registro.melhorias.includes(id), disabled:Boolean(aberto) }), el("b", { textContent:melhoria.nome }), el("small", { textContent:melhoria.ajuda }))));
    const marcadas = () => [...obras.querySelectorAll("input:checked")].map(({ value }) => value);
    obras.addEventListener("change", evento => { if (marcadas().length > TERRITORIO.melhorias) { evento.target.checked = false; aviso.textContent = `São até ${TERRITORIO.melhorias} melhorias.`; } });
    caixa.append(...[el("h3", { textContent:"Adaptar" }), el("div", { className:"territory-row" }, nome, cor), obras,
      aberto && el("p", { textContent:"As melhorias ficam travadas até o ataque acabar." }),
      botao("Salvar", agir(() => {
        const novo = nome.value.trim();
        if (novo.length < 3) throw new RangeError("O nome precisa de pelo menos 3 letras.");
        return adaptar(lugar.id, { nome:novo, cor:cor.value, melhorias:marcadas() });
      }, "Território salvo.")),
      !aberto && botao("Largar o território", evento => { if (confirm("Largar o lugar? Os bandidos voltam na hora.")) agir(() => largar(lugar.id), "Você largou o território.")(evento); }, "territory-link")].filter(Boolean));
    return caixa;
  }
}
// Fichas completas do grupo, para saber se alguém é visto no silêncio.
async function fichasDoGrupo(grupo) {
  const [{ db }, { doc, getDoc }] = await Promise.all([import("./oauth.js"), import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js")]);
  return (await Promise.all(grupo.map(({ id }) => getDoc(doc(db, "fichas", id))))).map(ficha => ficha.data());
}
