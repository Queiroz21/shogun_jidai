(() => {
  const header = document.getElementById("top-header");
  const actions = document.getElementById("header-right");
  if (!header || !actions) return;

  // Os links das páginas e o "Sair" ficam no menu único do portal (portal-theme.js),
  // sempre na mesma ordem. Aqui no topo só sobram a ficha, o XP e os botões da ADM.
  ["btnPerfil", "btnLoja", "btnInvocacoes", "btnHabilidades", "btnSolicitarXP", "btnMapa", "btnWiki", "btnLogout"]
    .forEach(id => document.getElementById(id)?.remove());
  const currentPage = location.pathname.split("/").pop() || "index.html";

  [["btnAdmin", "Admin", "admin.html"], ["btnGodMode", "GodMode", "godmode.html"]].forEach(([id, label, page]) => {
    let button = document.getElementById(id);
    if (!button) {
      button = document.createElement("button");
      button.id = id;
      button.className = "header-btn";
      button.hidden = true;
      if (id === "btnAdmin") button.addEventListener("click", () => {
        if (page !== currentPage) location.href = page;
      });
    }
    button.type = "button";
    button.textContent = label;
    actions.appendChild(button);
    if (page === currentPage) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
      button.disabled = true;
    }
  });

  const godModeButton = document.getElementById("btnGodMode");
  const adminButton = document.getElementById("btnAdmin");
  const headerLeft = document.getElementById("header-left");
  if (headerLeft && (adminButton || godModeButton)) {
    const adminActions = document.createElement("div");
    adminActions.className = "header-admin-actions";
    if (adminButton) adminActions.appendChild(adminButton);
    if (godModeButton) adminActions.appendChild(godModeButton);
    headerLeft.prepend(adminActions);
  }
  if (godModeButton) {
    godModeButton.addEventListener("click", () => {
      if (currentPage !== "godmode.html") location.href = "godmode.html";
    });

    const syncGodModeVisibility = () => {
      const onAdminSurface = currentPage === "admin.html" || currentPage === "godmode.html";
      const adminIsVisible = adminButton && !adminButton.hidden
        && getComputedStyle(adminButton).display !== "none";
      godModeButton.hidden = !(onAdminSurface || adminIsVisible);
    };
    syncGodModeVisibility();
    if (adminButton) {
      new MutationObserver(syncGodModeVisibility)
        .observe(adminButton, { attributes: true, attributeFilter: ["style", "hidden"] });
    }
  }

  actions.hidden = true;
})();
