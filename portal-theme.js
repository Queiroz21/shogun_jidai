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

  const sections = [
    { id:"personagem", label:"Personagem", links:[
      ["Ficha do personagem", "perfil.html"], ["Habilidades", "arvore_habilidade.html"],
      ["Invocações", "invocacoes.html"]
    ] },
    { id:"mundo", label:"Mundo", links:[
      ["Mapa, vilas e rotas", "mapa.html"], ["Valores das missões", "exploracao.html#exploration-pay"],
      ["Expedições", "exploracao.html#expedicoes"], ["Exploração", "exploracao.html"], ["Roleta de encontros", "expedicoes.html"], ["Estoque da vila", "estoques.html#guild-stock"],
      ["Submundo e contratos", "submundo.html"]
    ] },
    { id:"cenas", label:"Cenas", links:[
      ["Solicitar XP e Jutsus", "solicitar_xp.html"], ["Minhas solicitações", "solicitar_xp.html#my-requests"],
      ["Notificações", "perfil.html#profile-panel-notificacoes"]
    ] },
    { id:"mercado", label:"Mercado", links:[["Loja e comércio", "loja.html"]] },
    { id:"oficios", label:"Ofícios", pages:["craft.html", "oficios.html", "catalogo.html"], links:[["Mapa de coleta", "craft.html#regioes"]] },  // as outras seções ficam no menu lateral (oficios-menu.js)
    { id:"wiki", label:"Wiki", links:[
      ["Início da Wiki", "index.html", "catalog-inicio"], ["Jutsus", "index.html#jutsus", "catalog-jutsus"], ["Skills", "index.html#skills", "catalog-skills"],
      ["Regras", "regras.html"], ["Como Era e Como Vai Ser", "como-era.html"], ["Aprovação Pública (AP)", "aprovacao-publica.html"], ["Fama no Submundo", "fama-no-submundo.html"], ["História", "historia.html"], ["Clãs", "clas.html"],
      ["Caça e sensoriamento", "caca-sensoriamento.html"], ["Shogunito", "guia.html"]
    ] }
  ];

  function currentLink(list) {
    const page = location.pathname.split("/").pop() || "index.html";
    const exact = list.find(([, path]) => path === page + location.hash);
    if (exact) return exact[1];
    const prefix = list.find(([, path]) => path.includes("#") && location.hash && (page + location.hash).startsWith(path + "/"));
    if (prefix) return prefix[1];
    return list.find(([, path]) => path === page)?.[1] ?? list.find(([, path]) => path.split("#")[0] === page)?.[1] ?? null;
  }

  function buildLinks(nav, list) {
    const page = location.pathname.split("/").pop() || "index.html";
    for (const [label, path, id] of list) {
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
  }

  function setupPortalNavigation(banner) {
    const toolbar = document.getElementById("top-header");
    const wikiBar = document.querySelector(".catalog-bar");
    if (!toolbar && !wikiBar) return;

    const nav = document.createElement("nav");
    nav.className = "portal-destinations";
    nav.setAttribute("aria-label", "Seções do portal");
    const groups = document.createElement("div");
    groups.className = "portal-groups";
    const submenus = document.createElement("div");
    submenus.className = "portal-submenus";
    nav.append(groups, submenus);
    const panels = new Map();
    let openSection = null;

    function showSection(id) {
      openSection = id;
      for (const [key, { button, panel }] of panels) {
        const open = key === id;
        if (button.tagName === "BUTTON") button.setAttribute("aria-expanded", String(open));
        panel.hidden = !open;
      }
      submenus.hidden = !id;
    }

    function updateCurrent() {
      const page = location.pathname.split("/").pop() || "index.html";
      const current = sections.find(section => section.pages?.includes(page) || section.links.some(([, path]) => path.split("#")[0] === page));
      for (const section of sections) {
        const { button, panel } = panels.get(section.id);
        button.classList.toggle("portal-group-current", section === current);
        const path = currentLink(section.links);
        if (button.tagName === "A") {
          if (path) button.setAttribute("aria-current", "page");
          else button.removeAttribute("aria-current");
        }
        for (const link of panel.querySelectorAll("a[data-path]:not([data-page-owned])")) {
          if (link.dataset.path === path) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        }
      }
      showSection(current && current.links.length > 1 ? current.id : null);
    }

    for (const section of sections) {
      const direct = section.links.length === 1;
      const button = document.createElement(direct ? "a" : "button");
      if (direct) button.href = section.links[0][1];
      else button.type = "button";
      button.className = "portal-group";
      button.textContent = section.label;
      if (!direct) button.setAttribute("aria-controls", `portal-section-${section.id}`);
      const panel = document.createElement("div");
      panel.id = `portal-section-${section.id}`;
      panel.className = "portal-submenu";
      panel.setAttribute("aria-label", section.label);
      if (!direct) buildLinks(panel, section.links);
      panels.set(section.id, { button, panel });
      if (!direct) button.addEventListener("click", () => showSection(openSection === section.id ? null : section.id));
      groups.append(button);
      submenus.append(panel);
    }
    if (wikiBar) wikiBar.remove();
    updateCurrent();
    window.addEventListener("hashchange", updateCurrent);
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
    groups.append(signOut);
    (toolbar || banner).after(nav);

    if (location.protocol !== "file:") import("./oauth.js").then(({ observeSession }) => {
      observeSession(user => { signOut.hidden = !user; });
    }).catch(error => console.warn("Menu da conta indisponível.", error));
    if (location.protocol !== "file:") import("./ficha-ativa.js").then(({ montarBarraDaFicha }) => montarBarraDaFicha(nav))
      .catch(error => console.warn("Ficha ativa indisponível.", error));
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
    for (const [value, icon, label] of [["lua", "☾", "Modo escuro"], ["sol", "☀", "Modo claro"]]) {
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
    if (location.protocol !== "file:") import("./anuncio-reset.js?v=1").catch(error => console.warn("Anúncio indisponível", error));
    if (location.protocol !== "file:") import("./portal-notifications.js?v=revisao1").catch(error => console.warn("Avisos do portal indisponíveis", error));
    if (!document.querySelector(".wiki-guide")) {
      import("./guia-flutuante.js?v=revisao1").catch(error => console.warn("Guia da Wiki indisponível.", error));
    }
  });

  window.addEventListener("storage", event => {
    if (event.key === key) setTheme(valid(event.newValue) ? event.newValue : "lua");
  });
})();
