// Liga o nome de cada clã (data/clas.json) à página dele em clas.html, em qualquer texto da wiki.
// Uso: <script type="module" src="clas-links.js?v=revisao1"></script> em páginas da wiki. Funciona também com
// conteúdo que aparece depois (as páginas montam o texto por JavaScript). Não mexe em links, botões,
// campos, títulos, menus nem em nada marcado com data-sem-links-cla.
const IGNORAR = "a, button, input, textarea, select, option, script, style, code, pre, svg, h1, h2, h3, nav, header, aside, label, [contenteditable], [data-sem-links-cla]";
const APELIDOS = { "Hōzuki": ["Hozuki"], "Hyuuga": ["Hyūga"], "Juugo": ["Jūgo"], "Clã Ē": ["Clã E"] };
const NAO_LIGAR = new Set(["Sem Clã"]);  // expressão comum demais no texto
const slug = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const escRe = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const dados = await fetch("data/clas.json?v=revisao1").then(r => r.json()).catch(() => null);
if (dados?.clas?.length) {
  const alvo = new Map();
  for (const cla of dados.clas) {
    if (NAO_LIGAR.has(cla.id)) continue;
    for (const nome of [cla.id, ...(APELIDOS[cla.id] || [])]) alvo.set(nome, slug(cla.id));
  }
  const nomes = [...alvo.keys()].sort((a, b) => b.length - a.length).map(escRe);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${nomes.join("|")})(?![\\p{L}\\p{N}])`, "gu");
  const naPaginaDosClas = /(^|\/)clas\.html$/.test(location.pathname);

  const ligar = raiz => {
    if (!raiz || raiz.nodeType === Node.ELEMENT_NODE && raiz.closest(IGNORAR)) return;
    const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: node => !node.parentElement || node.parentElement.closest(IGNORAR) || !re.test(node.data)
        ? (re.lastIndex = 0, NodeFilter.FILTER_REJECT) : (re.lastIndex = 0, NodeFilter.FILTER_ACCEPT)
    });
    const textos = [];
    while (walker.nextNode()) textos.push(walker.currentNode);
    for (const texto of textos) {
      const proprio = texto.parentElement.closest(".clan-card")?.id;  // na própria ficha, o nome do clã não vira link
      const pedaços = document.createDocumentFragment();
      let fim = 0, mudou = false;
      for (const achado of texto.data.matchAll(re)) {
        const destino = alvo.get(achado[1]);
        if (destino === proprio) continue;
        pedaços.append(texto.data.slice(fim, achado.index));
        const link = document.createElement("a");
        link.href = `${naPaginaDosClas ? "" : "clas.html"}#${destino}`;
        link.className = "cla-link";
        link.textContent = achado[1];
        pedaços.append(link);
        fim = achado.index + achado[1].length;
        mudou = true;
      }
      if (!mudou) continue;
      pedaços.append(texto.data.slice(fim));
      texto.replaceWith(pedaços);
    }
  };

  let pendentes = new Set(), agendado = false;
  const processar = () => { agendado = false; const lista = [...pendentes]; pendentes = new Set(); lista.forEach(ligar); };
  new MutationObserver(mudanças => {
    for (const m of mudanças) for (const n of m.addedNodes) {
      if (n.nodeType === Node.ELEMENT_NODE) pendentes.add(n);
      else if (n.nodeType === Node.TEXT_NODE && n.parentElement) pendentes.add(n.parentElement);
    }
    if (pendentes.size && !agendado) { agendado = true; requestAnimationFrame(processar); }
  }).observe(document.body, { childList: true, subtree: true });
  ligar(document.body);
}
