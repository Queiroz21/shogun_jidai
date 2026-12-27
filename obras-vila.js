// Obras da vila: prédios que ainda dá para construir, quanto falta de cada material e as prioridades do líder.
import { constructionMaterialLabel, constructionRecipe, usefulForConstruction } from "./construcao-vila.js?v=2";
import { AP } from "./ap-regras.js?v=ap2";
import { proximaEscala, VILLAGE_SCALES } from "./vila-escalas.js?v=1";

export const MAX_PRIORIDADES = 2;
// Igual a prioridadesDaVila em firestore.rules. Vila que ainda usa o campo antigo tem uma obra só.
export const prioridadesDa = vila => vila?.prioridades ?? (vila?.obraAtual ? [vila.obraAtual] : []);
export const faseDa = vila => Math.max(1, VILLAGE_SCALES.findIndex(({ id }) => id === vila.scale) + 1);
// Prioridade já escolhida pelo líder continua valendo mesmo se o prédio for de uma fase à frente, pelo preço da fase da vila.
export const liberado = (predio, vila) => predio.fase <= faseDa(vila) || prioridadesDa(vila).includes(predio.id);
export const receitaDo = (predio, vila) => constructionRecipe(predio, liberado(predio, vila) ? Math.min(predio.fase, faseDa(vila)) : predio.fase);

const NOMES_ANTIGOS = { "base-anbu-avancada":"base-anbu" };
// Separa os prédios que faltam entre os que já dão para construir e os que a próxima fase libera.
// Um nível novo só aparece quando o anterior está de pé, e some o prédio cuja melhoria já existe.
export function prediosQueFaltam(predios, construidos, vila) {
  const feitos = new Set(construidos.map(id => NOMES_ANTIGOS[id] ?? id));
  const familia = predio => predio.melhora ?? predio.id, nivel = predio => predio.nivel ?? 1;
  const niveis = new Map();
  for (const predio of predios) if (feitos.has(predio.id)) niveis.set(familia(predio), Math.max(niveis.get(familia(predio)) ?? 0, nivel(predio)));
  const faltam = predios.filter(predio => nivel(predio) === (niveis.get(familia(predio)) ?? 0) + 1);
  return { abertos:faltam.filter(predio => liberado(predio, vila)), proximos:faltam.filter(predio => predio.fase === faseDa(vila) + 1 && !liberado(predio, vila)) };
}

// Quanto do estoque já serve para cada linha da receita. 100% só quando não falta nada.
export function andamento(receita, saldos, catalogo) {
  const linhas = receita.map(linha => {
    const tem = saldos.reduce((soma, { id, quantity }) => soma + (usefulForConstruction([linha], catalogo.get(id) ?? { id }) ? quantity : 0), 0);
    return { linha, precisa:linha.quantity, tem:Math.min(tem, linha.quantity) };
  });
  const precisa = linhas.reduce((soma, item) => soma + item.precisa, 0), tem = linhas.reduce((soma, item) => soma + item.tem, 0);
  return { linhas, pct:Math.floor(100 * tem / precisa) };
}

const el = (tag, texto = "", classe = "") => Object.assign(document.createElement(tag), { textContent:texto, className:classe });
function barra(pct, rotulo) {
  const caixa = el("div", "", "obra-barra");
  caixa.setAttribute("role", "progressbar");
  caixa.setAttribute("aria-label", rotulo);
  caixa.setAttribute("aria-valuemin", 0);
  caixa.setAttribute("aria-valuemax", 100);
  caixa.setAttribute("aria-valuenow", pct);
  const cheio = el("i");
  cheio.style.width = `${pct}%`;
  caixa.append(cheio);
  return caixa;
}

// { vila, predios, construidos, saldos, catalogo, itens, clas, pessoas, doar({ predio, linha, prioridade, falta, itens }) }
export function mostrarObras(caixa, { vila, predios, construidos, saldos, catalogo, itens, clas, pessoas, doar }) {
  const fase = faseDa(vila), escala = VILLAGE_SCALES[fase - 1];
  const { abertos, proximos } = prediosQueFaltam(predios, construidos, vila);
  const prioridades = prioridadesDa(vila).map(id => abertos.find(predio => predio.id === id)).filter(Boolean);
  const obras = abertos.map(predio => ({ predio, ...andamento(receitaDo(predio, vila), saldos, catalogo) }));

  function cartao({ predio, linhas, pct }, prioridade) {
    const artigo = el("article", "", prioridade ? "obra obra-prioridade" : "obra");
    artigo.dataset.predio = predio.id;
    const topo = el("header");
    const foto = Object.assign(el("img"), { src:`assets/predios/${predio.id}-${vila.color || "vermelho"}.png?v=predios2`, alt:"", loading:"lazy" });
    const nome = el("div");
    nome.append(el("h4", predio.nome));
    if (prioridade) nome.append(el("span", `★ Prioridade do líder · +${AP.bonusPreferido} AP por item`, "obra-selo"));
    topo.append(foto, nome, el("strong", `${pct}%`));
    const lista = el("ul");
    for (const { linha, precisa, tem } of linhas) {
      const item = el("li"), texto = constructionMaterialLabel(linha);
      const uteis = itens.filter(({ entrada }) => usefulForConstruction([linha], entrada));
      item.append(el("span", texto), el("b", `${tem} de ${precisa}`));
      if (tem >= precisa) item.append(el("small", "✓ Completo"));
      else {
        const botao = el("button", uteis.length ? "Doar" : "Sem na bolsa");
        botao.type = "button";
        botao.disabled = !uteis.length;
        botao.setAttribute("aria-label", uteis.length ? `Doar ${texto} para ${predio.nome}` : `Sua bolsa não tem ${texto}`);
        botao.addEventListener("click", () => doar({ predio, linha, prioridade, falta:precisa - tem, itens:uteis }));
        item.append(botao);
      }
      lista.append(item);
    }
    artigo.append(topo, barra(pct, `${predio.nome}: materiais no estoque`), lista);
    return artigo;
  }

  const evolucao = el("section", "", "obra-evolucao");
  const passo = proximaEscala(escala.id, clas.values());
  evolucao.append(el("h4", `Fase ${fase}: ${escala.label}${passo ? ` → ${passo.proxima.label}` : ""}`));
  if (!passo) evolucao.append(el("p", "A vila já está na escala máxima."));
  else {
    if (passo.pct !== null) {
      evolucao.append(barra(passo.pct, `Subida para ${passo.proxima.label}`), el("p", `${passo.pct}% do caminho. Falta juntar gente: ${passo.caminhos.map(({ texto }) => texto).join(", ou ")}.`));
    }
    evolucao.append(el("small", `Regra: ${passo.proxima.rule}. Hoje a vila tem ${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"} de ${clas.size} ${clas.size === 1 ? "clã" : "clãs"}.${
      vila.scaleLocked || passo.pct === null ? " Nesta vila, quem marca a subida é a ADM." : ""}`));
  }
  const daFase = predios.filter(predio => !predio.melhora && predio.fase <= fase);
  const faltamDaFase = abertos.filter(predio => daFase.includes(predio)).length;
  evolucao.append(el("small", `Prédios até esta fase: ${daFase.length - faltamDaFase} de ${daFase.length} de pé.`));

  const partes = [evolucao];
  if (vila.prioridadesFala) {
    const fala = el("blockquote", `“${vila.prioridadesFala}”`, "obra-fala");
    if (vila.prioridadesAutor) fala.append(el("cite", vila.prioridadesAutor));
    partes.push(fala);
  }
  const grade = lista => { const div = el("div", "", "obra-grade"); div.append(...lista); return div; };
  partes.push(el("h4", "Prioridades do líder"), prioridades.length
    ? grade(prioridades.map(predio => cartao(obras.find(obra => obra.predio === predio), true)))
    : el("p", "O líder ainda não escolheu as prioridades. Você já pode ajudar em qualquer prédio abaixo."));
  const outras = obras.filter(({ predio }) => !prioridades.includes(predio)).sort((a, b) => b.pct - a.pct || b.predio.fase - a.predio.fase || a.predio.nome.localeCompare(b.predio.nome, "pt-BR"));
  const resto = el("details", "", "obra-outras");
  resto.open = !prioridades.length;
  resto.append(el("summary", `Outros prédios que dá para construir (${outras.length})`), el("p", "Doar para eles não dá o bônus de prioridade, mas rende a AP normal e ajuda a vila."), grade(outras.map(obra => cartao(obra, false))));
  partes.push(resto);
  if (proximos.length) partes.push(el("p", `A próxima fase libera: ${proximos.map(({ nome, melhora }) => melhora === "predio-do-lider" ? `${nome} (o Prédio do Líder vira ele, no mesmo lugar)` : nome).join(", ")}.`, "obra-proximos"));
  partes.push(el("small", "O estoque é um só: a porcentagem conta tudo o que está nele, e construir um prédio gasta o material dos outros."));
  caixa.replaceChildren(...partes);
  return abertos;
}
