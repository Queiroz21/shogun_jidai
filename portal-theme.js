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

  const portalLinks = [
    ["Wiki", "index.html"], ["Perfil", "perfil.html"], ["Mapa", "mapa.html"],
    ["Habilidades", "arvore_habilidade.html"], ["Invocações", "invocacoes.html"], ["Loja", "loja.html"],
    ["Solicitar XP", "solicitar_xp.html"], ["Craft e coleta", "craft.html"], ["Lugares de coleta", "craft.html#locais"],
    ["Ofícios e bentos", "oficios.html"], ["Exploração", "exploracao.html"], ["Estoques", "estoques.html"],
    ["Roleta de encontros", "expedicoes.html"]
  ];

  function setupPortalNavigation(banner) {
    const local = document.querySelector(".catalog-bar");
    const toolbar = document.getElementById("top-header");
    if (!local && !toolbar) return;
    const nav = local || document.createElement("nav");
    if (!local) {
      nav.hidden = true;
      nav.setAttribute("aria-label", "Seções do portal");
      (toolbar || banner).after(nav);
    }
    nav.classList.add("portal-destinations");
    const current = location.pathname.split("/").pop() || "index.html";
    const known = new Set([...nav.querySelectorAll("a")].map(link => `${new URL(link.href).pathname.split("/").pop()}${link.hash}`));
    const restricted = [];
    for (const [label, path] of portalLinks) {
      if (known.has(path)) continue;
      const link = document.createElement("a");
      link.href = path;
      link.textContent = label;
      if (current === path) link.setAttribute("aria-current", "page");
      link.hidden = true;
      restricted.push(link);
      nav.append(link);
    }
    if (local) {
      const signOut = document.createElement("button");
      signOut.type = "button";
      signOut.textContent = "Sair";
      signOut.hidden = true;
      restricted.push(signOut);
      signOut.onclick = async () => {
        const { logout } = await import("./oauth.js");
        await logout();
      };
      nav.append(signOut);
    }
    if (location.protocol !== "file:") import("./oauth.js").then(({ observeSession }) => {
      observeSession(user => {
        if (!local) nav.hidden = !user;
        restricted.forEach(link => { link.hidden = !user; });
      });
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
    if (!document.querySelector(".wiki-guide")) {
      import("./guia-flutuante.js?v=marionetes1").catch(error => console.warn("Guia da Wiki indisponível.", error));
    }
  });

  window.addEventListener("storage", event => {
    if (event.key === key) setTheme(valid(event.newValue) ? event.newValue : "lua");
  });
})();
