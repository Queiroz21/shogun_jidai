(() => {
  const header = document.getElementById("top-header");
  const actions = document.getElementById("header-right");
  if (!header || !actions) return;

  const pages = [
    ["btnPerfil", "Perfil", "perfil.html"],
    ["btnLoja", "Loja", "loja.html"],
    ["btnInvocacoes", "Invocações", "invocacoes.html"],
    ["btnHabilidades", "Habilidades", "arvore_habilidade.html"],
    ["btnSolicitarXP", "Solicitar XP", "solicitar_xp.html"],
    ["btnMapa", "Mapa", "mapa.html"],
    ["btnWiki", "Wiki", "index.html"],
    ["btnAdmin", "Admin", "admin.html"],
    ["btnGodMode", "GodMode", "godmode.html"],
    ["btnLogout", "Sair", null]
  ];
  const currentPage = location.pathname.split("/").pop() || "arvore_habilidade.html";

  pages.forEach(([id, label, page]) => {
    let button = document.getElementById(id);
    let wasCreated = false;
    if (!button) {
      button = document.createElement("button");
      wasCreated = true;
      button.id = id;
      button.className = "header-btn";
      if (id === "btnAdmin" || id === "btnGodMode") button.hidden = true;
    }
    button.type = "button";
    button.textContent = label;
    actions.appendChild(button);

    if (wasCreated && page) {
      button.addEventListener("click", () => {
        if (page !== currentPage) location.href = page;
      });
    }

    if (page === currentPage) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
      button.disabled = true;
    }
  });

  const logoutButton = document.getElementById("btnLogout");
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      const { logout } = await import("./oauth.js");
      await logout();
    } catch (error) {
      console.error("Falha ao encerrar a sessão", error);
      window.alert("Não foi possível sair. Tente novamente.");
      logoutButton.disabled = false;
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

  const menuButton = document.createElement("button");
  menuButton.type = "button";
  menuButton.className = "header-menu-toggle";
  menuButton.setAttribute("aria-label", "Abrir menu");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
  header.insertBefore(menuButton, actions);

  const closeMenu = () => {
    header.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = header.classList.toggle("menu-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
  actions.addEventListener("click", closeMenu);
  document.addEventListener("click", event => {
    if (!header.contains(event.target)) closeMenu();
  });
})();
