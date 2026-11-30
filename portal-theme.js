(() => {
  const key = "shogun-jidai:tema";
  const valid = value => value === "lua" || value === "sol";
  const root = document.documentElement;
  const requested = new URLSearchParams(location.search).get("tema");
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  root.dataset.portalTheme = valid(saved) ? saved : requested === "chakra" ? "sol" : "lua";
  let controls;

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
  });

  window.addEventListener("storage", event => {
    if (event.key === key) setTheme(valid(event.newValue) ? event.newValue : "lua");
  });
})();
