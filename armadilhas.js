// Armadilhas das fichas (coleção armadilhas): o jogador cadastra no Perfil, marca a cena em Solicitar XP e a ADM aprova.
// Os campos seguem a "Ficha obrigatória" da skill Preparação de Armadilhas na Wiki (wiki-skills-mental.js).
import { collection, getDocs, limit, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const GATILHOS = { contato:"Contato: alguém encosta", pressao:"Pressão: alguém pisa ou põe peso", passagem:"Passagem: alguém cruza o fio ou a linha", ruptura:"Ruptura: alguém puxa ou rompe o fio" };
export const EFEITOS = { dano:"Só dano", derrubar:"Derruba", prender:"Prende", atrasar:"Atrasa o movimento", fumaca:"Solta fumaça", veneno:"Envenena", alarme:"Dá o alarme" };
export const AREAS = { uma:"1 casa", duas:"2 casas vizinhas", item:"A área que está na ficha do item (explosão ou fumaça)" };
export const PREPAROS = { antes:"Montada antes da luta", combate:"Montada na luta: uma ação completa" };
export const STATUS = { pendente:"Esperando a ADM", ajustar:"A ADM pediu ajuste", aprovada:"Aprovada" };
export const LIMITES = { nome:60, historiaMinima:40, historia:600, itens:8, quantidade:99, dano:999, motivo:300, porPedido:5 };
// Armadilhas armadas ao mesmo tempo em cada estágio de Preparação de Armadilhas.
export const SIMULTANEAS = [0, 1, 2, 2, 3, 3];

export const el = (tag, texto = "", classe = "") => Object.assign(document.createElement(tag), { textContent:texto, className:classe });
export const linkValido = link => /^https?:\/\/\S+$/i.test(link);
export const nivelDaSkill = (ficha, id) => { const tem = ficha?.skills?.[id]; return Number(tem?.level ?? tem) || 0; };
const ordem = (a, b) => (b.criadaEm?.seconds || 0) - (a.criadaEm?.seconds || 0);
const ler = async (db, ...filtros) => (await getDocs(query(collection(db, "armadilhas"), ...filtros, limit(100)))).docs
  .map(item => ({ ...item.data(), id:item.id })).sort(ordem);
export const armadilhasDaFicha = (db, fichaId) => ler(db, where("fichaId", "==", fichaId));
export const armadilhasPendentes = (db, fichaId) => ler(db, where("status", "==", "pendente"), ...(fichaId ? [where("fichaId", "==", fichaId)] : []));

export const dobrar = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
let catalogo;
// Itens que cabem numa armadilha, com o dano ou o efeito que já está na ficha de cada um.
export function carregarItens() {
  catalogo ??= Promise.all(["craft.json?v=revisao1", "oficios.json?v=revisao1", "kit-inicial.json?v=revisao1"].map(async arquivo => {
    const resposta = await fetch(`data/${arquivo}`);
    if (!resposta.ok) throw new Error("Lista de itens indisponível.");
    return resposta.json();
  })).then(([craft, oficios, kit]) => {
    const itens = new Map();
    const listas = [oficios.armas, oficios.pergaminhos, oficios.pocoes, craft.itens, oficios.materiais, oficios.materiais_oficio, oficios.barras, kit.comum];
    for (const item of listas.flat().filter(Boolean)) {
      if (!itens.has(item.id)) itens.set(item.id, { id:item.id, nome:item.nome, rank:item.rank || "", registro:registroDoItem(item), busca:dobrar(`${item.nome} ${(item.aliases || []).join(" ")}`) });
    }
    return itens;
  }).catch(erro => { catalogo = undefined; throw erro; });
  return catalogo;
}
function registroDoItem(item) {
  if (item.familia === "etiqueta-explosiva") return `dano ${item.efeito.match(new RegExp(`\\b${item.rank} (\\d+)`))?.[1]}`;
  if (item.dano_base) return [`dano ${item.dano_base}`, item.alcance === "armadilha" ? item.propriedade : ""].filter(Boolean).join(". ");
  return item.id.startsWith("veneno-") ? item.funcao || "" : item.id === "bomba-de-fumaca-simples" ? item.descricao : "";
}
export function buscarItens(itens, consulta, limite = 8) {
  const termos = dobrar(consulta).split(/\s+/).filter(Boolean);
  return !termos.length ? [] : [...itens.values()].filter(item => termos.every(termo => item.busca.includes(termo)))
    .sort((a, b) => b.busca.startsWith(termos[0]) - a.busca.startsWith(termos[0]) || a.nome.length - b.nome.length).slice(0, limite);
}

export const textoDosItens = itens => (Array.isArray(itens) ? itens : []).map(item => `${Number(item.qtd) || 1}× ${item.nome}${item.id ? "" : " (fora da lista)"}`).join(", ");
export const linhaDaArmadilha = a => `${a.nome}: dano ${a.dano}; gatilho ${(GATILHOS[a.gatilho] || "").split(":")[0].toLowerCase()}; efeito: ${(EFEITOS[a.efeito] || "").toLowerCase()}; itens: ${textoDosItens(a.itens)}`;

// Dados da armadilha em lista, iguais para o jogador e para a ADM.
export function dadosDaArmadilha(a) {
  const dados = el("dl", "", "armadilha-dados");
  const linhas = [["Dano", String(a.dano)], ["Ativação", GATILHOS[a.gatilho]], ["Efeito", EFEITOS[a.efeito]], ["Área", AREAS[a.area]], ["Preparo", PREPAROS[a.preparo]],
    ["Itens", textoDosItens(a.itens)], ["Como foi criada", a.historia]];
  for (const [nome, valor] of linhas) {
    const linha = el("div");
    linha.append(el("dt", nome), el("dd", valor || "Não informado"));
    dados.append(linha);
  }
  if (linkValido(a.link || "")) {
    const linha = el("div"), valor = el("dd");
    valor.append(Object.assign(el("a", "Abrir a cena"), { href:a.link, target:"_blank", rel:"noopener noreferrer" }));
    linha.append(el("dt", "Cena"), valor);
    dados.append(linha);
  }
  return dados;
}
