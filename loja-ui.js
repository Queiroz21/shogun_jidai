// Loja: abas, contagem, busca e filtro por tipo. Só mexe no visual; quem preenche as prateleiras é loja.js.
(function () {
  const abas = [...document.querySelectorAll(".aba")];
  function abrir(aba) {
    abas.forEach(a => {
      const ativa = a === aba;
      a.setAttribute("aria-selected", ativa);
      a.tabIndex = ativa ? 0 : -1;
      document.getElementById(a.getAttribute("aria-controls")).hidden = !ativa;
    });
  }
  abas.forEach((a, i) => {
    a.addEventListener("click", () => abrir(a));
    a.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = abas[(i + d + abas.length) % abas.length]; abrir(n); n.focus(); }
    });
  });
  abrir(abas[0]);

  document.querySelectorAll(".prateleira").forEach(sec => {
    const grades = [...sec.querySelectorAll(".items-grid")], busca = sec.querySelector(".busca input"), caixa = sec.querySelector(".filtros");
    let tipo = "";
    function aplicar() {
      const q = (busca?.value || "").trim().toLowerCase();
      sec.querySelectorAll(".item-card").forEach(c => {
        c.hidden = (tipo && c.dataset.type !== tipo) || (q && !c.dataset.nome.includes(q));
      });
    }
    function montar() {
      const cartas = [...sec.querySelectorAll(".item-card")];
      const conta = document.querySelector(`[aria-controls="${sec.id}"] .conta`);
      if (conta) conta.textContent = cartas.length;
      if (!caixa) return;
      const tipos = [...new Set(cartas.map(c => c.dataset.type))].sort((a, b) => a.localeCompare(b, "pt"));
      if (!tipos.includes(tipo)) tipo = "";
      caixa.innerHTML = tipos.length > 1 ? ["", ...tipos].map(t =>
        `<button type="button" class="filtro" data-tipo="${t.replace(/"/g, "&quot;")}" aria-pressed="${t === tipo}">${t ? t.replace(/</g, "&lt;") : "Todos"}</button>`).join("") : "";
      aplicar();
    }
    caixa?.addEventListener("click", e => {
      const b = e.target.closest(".filtro"); if (!b) return;
      tipo = b.dataset.tipo;
      caixa.querySelectorAll(".filtro").forEach(x => x.setAttribute("aria-pressed", x === b));
      aplicar();
    });
    busca?.addEventListener("input", aplicar);
    const obs = new MutationObserver(montar);
    grades.forEach(g => obs.observe(g, { childList: true }));
    montar();
  });
})();
