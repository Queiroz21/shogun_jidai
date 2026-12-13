const guideUrl = new URL("guia.html?painel=1&v=4", import.meta.url);
const style = document.createElement("link");
style.rel = "stylesheet";
style.href = new URL("guia-flutuante.css?v=3", import.meta.url).href;

const launcher = document.createElement("button");
launcher.type = "button";
launcher.id = "wiki-help-launcher";
launcher.textContent = "?";
launcher.title = "Abrir Guia da Wiki";
launcher.setAttribute("aria-label", launcher.title);
launcher.setAttribute("aria-haspopup", "dialog");
launcher.setAttribute("aria-expanded", "false");
launcher.setAttribute("aria-controls", "wiki-help-dialog");
launcher.hidden = true;
for (const event of ["load", "error"]) style.addEventListener(event, () => { launcher.hidden = false; }, { once:true });

const panel = document.createElement("dialog");
panel.id = "wiki-help-dialog";
panel.setAttribute("aria-labelledby", "wiki-help-title");
panel.innerHTML = `<header>
  <img class="wiki-help-avatar" src="assets/shogunito.webp" width="40" height="40" alt="">
  <h2 id="wiki-help-title">Shogunito</h2>
  <button type="button" aria-label="Fechar guia" title="Fechar guia" autofocus>×</button>
</header>`;

const frame = document.createElement("iframe");
frame.title = "Conversa com o Guia da Wiki";
panel.append(frame);

document.head.append(style);
document.body.append(launcher, panel);

function focusQuestion() {
  if (!panel.open || !matchMedia("(pointer: fine)").matches) return;
  frame.contentDocument?.getElementById("guide-question")?.focus({ preventScroll:true });
}

function fitViewport() {
  const viewport = window.visualViewport;
  if (!panel.open || !viewport) return;
  panel.style.setProperty("--wiki-help-height", `${viewport.height}px`);
  panel.style.setProperty("--wiki-help-bottom", `${Math.max(0, innerHeight - viewport.height - viewport.offsetTop)}px`);
}
window.visualViewport?.addEventListener("resize", fitViewport);
window.visualViewport?.addEventListener("scroll", fitViewport);

launcher.addEventListener("click", () => {
  if (panel.open) return;
  if (!frame.hasAttribute("src")) frame.src = guideUrl.href;
  panel.showModal();
  launcher.setAttribute("aria-expanded", "true");
  fitViewport();
  focusQuestion();
});
function closeGuide() {
  panel.close();
  launcher.setAttribute("aria-expanded", "false");
  launcher.focus({ preventScroll:true });
}
panel.querySelector("button").addEventListener("click", closeGuide);
panel.addEventListener("click", event => { if (event.target === panel) closeGuide(); });
panel.addEventListener("cancel", event => {
  event.preventDefault();
  closeGuide();
});
frame.addEventListener("load", () => {
  frame.contentDocument?.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !panel.open) return;
    event.preventDefault();
    closeGuide();
  });
  focusQuestion();
});

// A janela do mapa deixa os controles externos inativos enquanto estiver aberta.
const map = document.getElementById("map-app");
if (map) {
  const launcherHost = new MutationObserver(records => {
    const changed = records.map(record => record.target).filter(target => target !== panel && target instanceof HTMLDialogElement);
    if (!changed.length) return;
    const active = changed.findLast(dialog => dialog.matches(":modal")) ??
      [...document.querySelectorAll("dialog:modal")].findLast(dialog => dialog !== panel);
    const host = active ?? document.body;
    if (launcher.parentElement !== host) host.append(launcher);
  });
  launcherHost.observe(document.body, { attributes:true, attributeFilter:["open"], subtree:true });
}
