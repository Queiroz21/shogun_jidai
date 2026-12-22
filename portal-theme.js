(() => {
  const key = "shogun-jidai:tema";
  const valid = value => value === "lua" || value === "sol";
  const root = document.documentElement;
  if (root.dataset.guideEmbedded === "true") return;
  const requested = new URLSearchParams(location.search).get("tema");
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  root.dataset.portalTheme = valid(saved) ? saved : requested === "chakra" ? "sol" : "lua";
  let controls;

  // Menu único do portal: mesma ordem e mesma posição em todas as páginas.
  // Nenhum botão some nem muda de lugar; só o da página atual fica destacado.
  const portalLinks = [
    ["Wiki", "index.html"], ["Perfil", "perfil.html"], ["Mapa", "mapa.html"],
    ["Habilidades", "arvore_habilidade.html"], ["Invocações", "invocacoes.html"], ["Loja", "loja.html"],
    ["Solicitar XP", "solicitar_xp.html"], ["Craft e coleta", "craft.html"], ["Lugares de coleta", "craft.html#locais"],
    ["Ofícios e bentos", "oficios.html"], ["Exploração", "exploracao.html"], ["Minha bolsa", "estoques.html"],
    ["Roleta de encontros", "expedicoes.html"]
  ];
  // Segunda linha, só nas páginas da wiki: sempre igual, na mesma ordem.
  const wikiLinks = [
    ["Jutsus", "index.html#jutsus", "catalog-jutsus"], ["Skills", "index.html#skills", "catalog-skills"],
    ["Regras", "regras.html"], ["História", "historia.html"], ["Clãs", "clas.html"], ["Marionetes", "oficios.html#marionetes"],
    ["Caça e sensoriamento", "caca-sensoriamento.html"], ["Guia da Wiki", "guia.html"]
  ];

  function currentLink(list) {
    const page = location.pathname.split("/").pop() || "index.html";
    const exact = list.find(([, path]) => path === page + location.hash);
    if (exact) return exact[1];
    const sameHashPrefix = list.find(([, path]) => path.includes("#") && location.hash && (page + location.hash).startsWith(path + "/"));
    if (sameHashPrefix) return sameHashPrefix[1];
    const samePage = list.find(([, path]) => path === page);
    return samePage ? samePage[1] : null;
  }

  function markCurrent(nav, list) {
    const current = currentLink(list);
    nav.querySelectorAll("a[data-path]:not([data-page-owned])").forEach(link => {
      if (link.dataset.path === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function buildLinks(nav, list) {
    const page = location.pathname.split("/").pop() || "index.html";
    for (const [label, path, id] of list) {
      // A wiki (wiki.js) já guarda os links Jutsus/Skills pelo id: reaproveita o mesmo elemento.
      const existing = id && document.getElementById(id);
      const link = existing || document.createElement("a");
      if (existing) link.dataset.pageOwned = "true";
      const [file, hash] = path.split("#");
      link.href = hash && file === page ? `#${hash}` : path;
      link.dataset.path = path;
      if (id) link.id = id;
      link.textContent = label;
      nav.append(link);
    }
    markCurrent(nav, list);
    window.addEventListener("hashchange", () => markCurrent(nav, list));
  }

  function setupPortalNavigation(banner) {
    const toolbar = document.getElementById("top-header");
    const wikiBar = document.querySelector(".catalog-bar");
    if (!toolbar && !wikiBar) return;

    const nav = document.createElement("nav");
    nav.className = "portal-destinations";
    nav.setAttribute("aria-label", "Seções do portal");
    buildLinks(nav, portalLinks);
    const signOut = document.createElement("button");
    signOut.type = "button";
    signOut.className = "portal-sign-out";
    signOut.textContent = "Sair";
    signOut.hidden = true;
    signOut.addEventListener("click", async () => {
      signOut.disabled = true;
      try {
        const { logout } = await import("./oauth.js");
        await logout();
      } catch (error) {
        console.error("Falha ao encerrar a sessão", error);
        signOut.disabled = false;
      }
    });
    nav.append(signOut);
    (toolbar || banner).after(nav);

    if (wikiBar) {
      const old = [...wikiBar.children];
      wikiBar.classList.add("wiki-subnav");
      wikiBar.setAttribute("aria-label", "Seções da wiki");
      buildLinks(wikiBar, wikiLinks);
      old.forEach(element => { if (!element.dataset.path) element.remove(); });
    }

    if (location.protocol !== "file:") import("./oauth.js").then(({ observeSession }) => {
      observeSession(user => { signOut.hidden = !user; });
    }).catch(error => console.warn("Menu da conta indisponível.", error));
  }

  function setTheme(value) {
    root.dataset.portalTheme = value;
    controls?.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.theme === value));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    let banner = document.querySelector(".masthead");
    if (!banner) {
      banner = document.createElement("header");
      banner.className = "masthead portal-brand-bar";
      banner.innerHTML = '<div class="masthead-inner"><a class="brand" href="index.html" aria-label="Shogun Jidai, início"><img src="assets/shogun-jidai-barra.png" width="1305" height="107" alt=""></a></div>';
      document.body.prepend(banner);
      document.body.classList.add("portal-branded");
      if (document.getElementById("top-header")) document.body.classList.add("portal-branded-nav");
    }
    controls = document.createElement("div");
    controls.className = "portal-theme-switch";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Tema do portal");
    for (const [value, icon, label] of [["lua", "☾", "Lua — fundo preto"], ["sol", "☀", "Sol — fundo roxo e azul"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.theme = value;
      button.textContent = icon;
      button.title = label;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => {
        try { localStorage.setItem(key, value); } catch {}
        setTheme(value);
      });
      controls.append(button);
    }
    banner.append(controls);
    setTheme(root.dataset.portalTheme);
    setupPortalNavigation(banner);
    if (location.protocol !== "file:") import("./portal-notifications.js?v=avisos2").catch(error => console.warn("Avisos do portal indisponíveis", error));
    if (!document.querySelector(".wiki-guide")) {
      import("./guia-flutuante.js?v=caca-rastreio1").catch(error => console.warn("Guia da Wiki indisponível.", error));
    }
  });

  window.addEventListener("storage", event => {
    if (event.key === key) setTheme(valid(event.newValue) ? event.newValue : "lua");
  });
})();
