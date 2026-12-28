// Menu lateral da wiki de ofícios (craft.html, oficios.html e catalogo.html). Seção nova = uma linha em SECOES.
// Cada linha: ícone (.px-* em oficios-menu.css), nome, endereço e as outras âncoras da mesma página que pertencem a ela.
(() => {
  const SECOES = [
    ["mapa", "Mapa de coleta", "craft.html#regioes", ["", "locais", "regiao", "zona", "local"]],
    ["bau", "Itens e materiais", "craft.html#itens", ["item"]],
    ["receita", "Receitas", "craft.html#receitas", ["receita"]],
    ["martelo", "Construções", "craft.html#predios", ["predio"]],
    ["arco", "Caça", "oficios.html#caca", ["animal", "materiais", "material"]],
    ["peixe", "Pesca", "oficios.html#pesca", ["peixe"]],
    ["bento", "Bentos", "oficios.html#bentos", ["bento"]],
    ["katana", "Armas", "oficios.html#armas", ["arma"]],
    ["armadura", "Armaduras", "oficios.html#armaduras", ["armadura"]],
    ["pergaminho", "Pergaminhos", "oficios.html#pergaminhos", ["pergaminho"]],
    ["marionete", "Marionetes", "oficios.html#marionetes", ["marionete"]],
    ["cha", "Casas de chá e restaurantes", "craft.html#paradas", ["parada"]],
    ["livro", "Regras dos ofícios", "oficios.html#como", ["", "pocoes", "recursos", "oficio"]],
    ["lupa", "Busca geral", "catalogo.html#itens", ["", "receitas", "caca-pesca"]]
  ];
  const page = location.pathname.split("/").pop() || "craft.html";
  const nav = document.createElement("nav");
  nav.className = "of-menu";
  nav.setAttribute("aria-label", "Seções dos ofícios");
  const links = SECOES.map(([icon, label, path, others]) => {
    const [file, hash] = path.split("#");
    const link = document.createElement("a");
    link.href = file === page ? `#${hash}` : path;
    const mark = document.createElement("i");
    mark.className = `px px-${icon}`;
    mark.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = label;
    link.append(mark, text);
    nav.append(link);
    return { link, icon, kinds:file === page ? [hash, ...others] : [] };
  });
  document.currentScript.before(nav);

  function mark() {
    const kind = location.hash.slice(1).split("/")[0];
    const current = links.find(({ kinds }) => kinds.includes(kind)) || links.find(({ kinds }) => kinds.includes(""));
    for (const entry of links) {
      if (entry === current) entry.link.setAttribute("aria-current", "page");
      else entry.link.removeAttribute("aria-current");
    }
    document.body.dataset.oficio = current?.icon || "";
    // No celular o menu é uma fila que rola para o lado: mostra o botão da seção aberta.
    if (current && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = current.link.offsetLeft - (nav.clientWidth - current.link.offsetWidth) / 2;
  }
  mark();
  window.addEventListener("hashchange", mark);
  document.addEventListener("DOMContentLoaded", () => {
    mark();
    // Em tela estreita a lista de resultados só aparece durante a busca, para o mapa vir primeiro.
    const search = document.getElementById("search");
    const searching = () => document.body.classList.toggle("of-buscando", Boolean(search.value.trim()));
    search?.addEventListener("input", searching);
    window.addEventListener("hashchange", () => setTimeout(searching));
  });
})();
