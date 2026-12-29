// Busca de jutsus da Wiki para os formulários de XP (jogador e ADM).
import { loadWikiCatalog } from "./wiki-acervo-loader.js?v=revisao1";

export const escapar = text => String(text ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
const numeros = { 1:"um", 2:"duas", 3:"tres", 4:"quatro", 5:"cinco", 6:"seis", 7:"sete", 8:"oito", 9:"nove" };
const ignoradas = new Set(["o", "a", "os", "as", "de", "da", "do", "das", "dos", "e", "jutsu", "no", "na"]);
const norm = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/\b[1-9]\b/g, n => numeros[n]).replace(/[^a-z0-9]+/g, " ").trim();

let catalogo;
export function carregarJutsus() {
  catalogo ??= loadWikiCatalog().then(({ articles }) => articles.filter(a => !a.category.startsWith("Skill ·"))
    .map(a => ({ id:a.id, nome:a.name, japones:a.japanese || "", aliases:a.aliases || [], naturezas:a.elements ?? (a.element ? [a.element] : []),
      estilos:a.styles || [], rankFonte:a.criado ? "" : a.rank || "", texto:norm([a.name, a.japanese, ...(a.aliases || [])].join(" ")), chave:norm(a.name) })))
    .catch(error => { catalogo = undefined; throw error; });
  return catalogo;
}

export function buscar(jutsus, consulta, limite = 8) {
  const alvo = norm(consulta);
  const termos = alvo.split(" ").filter(t => t && !ignoradas.has(t));
  if (!termos.length) return [];
  return jutsus.filter(j => termos.every(t => j.texto.includes(t)))
    .sort((a, b) => (b.chave === alvo) - (a.chave === alvo) || b.chave.startsWith(alvo) - a.chave.startsWith(alvo)
      || a.nome.length - b.nome.length).slice(0, limite);
}

export const idDoNovo = nome => `rpg-${norm(nome).replace(/ /g, "-").slice(0, 80)}`;

// Campo de busca. Guarda { articleId, nome } em campo.valor(); articleId vazio = jutsu que ainda não está na Wiki.
export function montarBusca(container, { inicial = null, onChange = () => {} } = {}) {
  container.innerHTML = `<input type="search" class="jutsu-busca" maxlength="120" autocomplete="off" placeholder="Digite o nome do jutsu" aria-label="Nome do jutsu">
    <div class="jutsu-resultados" role="group" aria-label="Jutsus encontrados"></div>
    <p class="jutsu-escolhido" role="status"></p>`;
  const input = container.querySelector("input");
  const lista = container.querySelector(".jutsu-resultados");
  const status = container.querySelector(".jutsu-escolhido");
  let valor = null;
  const escolher = (novo, avisar = true) => {
    valor = novo;
    lista.replaceChildren();
    if (novo) input.value = novo.nome;
    status.innerHTML = !novo ? "" : novo.articleId
      ? `✓ <a href="index.html#${escapar(novo.articleId)}" target="_blank" rel="noopener">${escapar(novo.nome)}</a> (já está na Wiki)`
      : `✓ ${escapar(novo.nome)} (novo: entra na Wiki se for aprovado)`;
    if (avisar) onChange(valor);
  };
  const procurar = async () => {
    const consulta = input.value.trim();
    if (valor) { valor = null; status.textContent = ""; onChange(null); }
    if (consulta.length < 2) { lista.replaceChildren(); return; }
    let achados;
    try {
      lista.textContent = "Procurando na Wiki…";
      achados = buscar(await carregarJutsus(), consulta);
    } catch { lista.textContent = "Não foi possível abrir a Wiki agora. Tente novamente."; return; }
    if (input.value.trim() !== consulta) return;
    lista.replaceChildren(...achados.map(j => {
      const botao = document.createElement("button");
      botao.type = "button";
      const outro = j.aliases[0] || j.japones;
      botao.innerHTML = `${escapar(j.nome)}${outro ? `<small>${escapar(outro)}</small>` : ""}`;
      botao.addEventListener("click", () => escolher({ articleId:j.id, nome:j.nome }));
      return botao;
    }));
    const novo = document.createElement("button");
    novo.type = "button";
    novo.className = "jutsu-novo";
    novo.textContent = `+ Não está na lista: usar "${consulta}" como jutsu novo`;
    novo.addEventListener("click", () => escolher({ articleId:"", nome:consulta }));
    lista.append(novo);
  };
  let espera;
  input.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(procurar, 180); });
  if (inicial) escolher(inicial, false);
  return { valor:() => valor, limpar:() => { input.value = ""; escolher(null); }, input };
}
