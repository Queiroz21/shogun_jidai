// Anúncio das novas regras e do reset, no topo das páginas, até o fim do prazo. Não lê o banco.
import { PRAZO_TEXTO, resetAberto } from "./reset-prazo.js?v=1";

const CHAVE = "shogun-jidai:anuncio-reset";
let fechado;
try { fechado = localStorage.getItem(CHAVE); } catch { /* sem armazenamento */ }

if (resetAberto() && !fechado) {
  const faixa = document.createElement("aside");
  faixa.id = "anuncio-reset";
  faixa.style.cssText = "display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;justify-content:center;padding:.7rem 1rem;background:#3a2605;border-bottom:1px solid #f0a52b;color:#ffe2a6;text-align:center";
  const link = (href, textContent) => Object.assign(document.createElement("a"), { href, textContent, style:"color:#fff;font-weight:700;text-decoration:underline" });
  const fechar = Object.assign(document.createElement("button"), { type:"button", textContent:"Fechar",
    style:"background:none;border:1px solid #f0a52b;border-radius:.4rem;color:inherit;padding:.2rem .7rem;cursor:pointer" });
  fechar.addEventListener("click", () => {
    try { localStorage.setItem(CHAVE, "fechado"); } catch { /* sem armazenamento */ }
    faixa.remove();
  });
  faixa.append(Object.assign(document.createElement("span"), { textContent:`As regras mudaram. Você pode resetar atributos e Perks até ${PRAZO_TEXTO}.` }),
    link("como-era.html", "Ler as novas regras"), link("perfil.html", "Abrir minha ficha"), fechar);
  document.body.prepend(faixa);
}
