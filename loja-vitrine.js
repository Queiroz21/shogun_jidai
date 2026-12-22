// Vitrine de exibição da loja: itens de exemplo (bentos, peixes, armas, armaduras, pergaminhos, poções).
// Preços provisórios vêm de data/loja-vitrine.json (base do rank x multiplicador do tipo). Só exibição.
(async () => {
  const grade = document.getElementById("vitrineItens");
  if (!grade) return;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
  try {
    const [cfg, dados] = await Promise.all(
      ["data/loja-vitrine.json?v=vitrine1", "data/oficios.json?v=armas-guia3"].map(u => fetch(u).then(r => r.json()))
    );
    const detalhe = (lista, x) => ({
      bentos: () => x.alcance,
      peixes: () => x.descricao,
      armas: () => [x.tipo, x.atk ? `ATK ${x.atk}` : ""].filter(Boolean).join(", "),
      armaduras: () => [x.slot, x.def ? `DEF ${x.def}` : ""].filter(Boolean).join(", "),
      pergaminhos: () => x.efeito,
      pocoes: () => x.funcao
    }[lista]?.() || "");

    const cartas = cfg.itens.map(ref => {
      const x = (dados[ref.lista] || []).find(i => i.id === ref.id);
      if (!x) return "";
      const tipo = cfg.tipo_por_lista[ref.lista] || "Outros";
      const rank = String(x.rank || "").toUpperCase();
      const calculated = ref.preco ?? Math.round((cfg.base_por_rank[rank] || 0) * (cfg.multiplicador_por_tipo[tipo] ?? 1));
      const preco = rank === "S" || rank === "SS" ? "?" : rank === "E" ? Math.min(2500, Math.max(1000, calculated)) : calculated;
      const sprite = `assets/itens/${x.sprite || x.id}.png`;
      const selo = /^(E|D|C|B|A|S|SS)$/.test(rank) ? `<span class="item-rank r-${rank}" title="Rank ${rank}">${rank}</span>` : "";
      const botao = cfg.compravel
        ? `<button class="item-btn" type="button" disabled>Comprar</button>`
        : `<button class="item-btn" type="button" disabled title="Item de exibição">Em breve</button>`;
      return `
      <article class="item-card exibicao" data-type="${esc(tipo)}" data-nome="${esc(String(x.nome).toLowerCase())}">
        <span class="fita">Exibição</span>
        <div class="item-icon"><img src="${esc(sprite)}" alt="${esc(x.nome)}" loading="lazy">${selo}</div>
        <h3 class="item-name">${esc(x.nome)}</h3>
        <p class="item-type">${esc(tipo)}</p>
        ${detalhe(ref.lista, x) ? `<p class="item-desc">${esc(detalhe(ref.lista, x))}</p>` : ""}
        <div class="item-foot"><span class="item-price${cfg.provisorio ? " provisorio" : ""}" title="${cfg.provisorio ? "Preço provisório" : ""}"><i class="koban" aria-hidden="true"></i>${preco}<small>ryous</small></span>${botao}</div>
      </article>`;
    }).join("");
    grade.innerHTML = cartas || '<div class="empty-state">A vitrine está vazia.</div>';
  } catch (erro) {
    console.error("Vitrine da loja", erro);
    grade.innerHTML = '<div class="empty-state">Não foi possível montar a vitrine agora. Recarregue a página.</div>';
  }
})();
