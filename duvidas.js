// Página Dúvidas rápidas: mostra a mesma lista que o Shogunito usa (guia-jogador.js e guia-regras.js).
import { guiaDoJogador } from "./guia-jogador.js?v=regras1";
import { gruposDeRegra, guiaDasRegras } from "./guia-regras.js?v=regras1";

const fold = texto => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const ancora = texto => fold(texto).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const criar = (tag, campos = {}, ...filhos) => { const el = Object.assign(document.createElement(tag), campos); el.append(...filhos); return el; };
const grupos = [...gruposDeRegra, ["Primeiras dúvidas de jogador", guiaDoJogador.filter(linha => !guiaDasRegras.includes(linha))]];

const lista = document.getElementById("duvidas-lista"), status = document.getElementById("duvidas-status"), filtro = document.getElementById("duvidas-filtro");
const itens = [];
lista.replaceChildren(...grupos.map(([nome, linhas]) => criar("section", { id:ancora(nome) }, criar("h2", { textContent:nome }),
  ...linhas.map(([titulo, url, resposta, chaves]) => {
    const item = criar("details", { id:`d-${ancora(titulo)}` }, criar("summary", { textContent:titulo }));
    for (const linha of resposta.split("\n")) {
      const rotulo = linha.match(/^(Regra|Exemplo|Trava): /)?.[0] ?? "";
      item.append(criar("p", {}, ...(rotulo ? [criar("b", { textContent:rotulo })] : []), linha.slice(rotulo.length)));
    }
    item.append(criar("p", {}, criar("a", { href:url, textContent:"Ver a página completa" })));
    itens.push({ item, texto:fold(`${titulo} ${chaves} ${resposta}`) });
    return item;
  }))));
document.getElementById("duvidas-indice").replaceChildren(...grupos.map(([nome]) => criar("a", { href:`#${ancora(nome)}`, textContent:nome })));

filtro.addEventListener("input", () => {
  const palavras = fold(filtro.value).split(/\s+/).filter(Boolean);
  let total = 0;
  for (const { item, texto } of itens) {
    item.hidden = !palavras.every(palavra => texto.includes(palavra));
    if (!item.hidden) total++;
  }
  for (const secao of lista.children) secao.hidden = ![...secao.querySelectorAll("details")].some(item => !item.hidden);
  status.textContent = !palavras.length ? "" : total ? `${total} ${total === 1 ? "dúvida encontrada" : "dúvidas encontradas"}.` : "Nada com essas palavras. Pergunte ao Shogunito pelo botão ? da Wiki.";
});
// O link direto (#d-...) abre a resposta.
const abrir = () => { const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (alvo) { if (alvo.matches("details")) alvo.open = true; alvo.scrollIntoView(); } };
addEventListener("hashchange", abrir);
if (location.hash) abrir();
