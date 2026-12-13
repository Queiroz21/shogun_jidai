const guideUrl = new URL("guia.html?v=painel-direto", import.meta.url);
const style = document.createElement("link");
style.rel = "stylesheet";
style.href = new URL("guia-flutuante.css?v=4", import.meta.url).href;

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
</header>
<div class="wiki-help-loading">
  <p role="status">Carregando o Shogunito…</p>
  <button type="button" hidden>Tentar novamente</button>
  <a target="_blank" rel="noopener">Abrir o guia em outra aba</a>
</div>`;

const loading = panel.querySelector(".wiki-help-loading");
const status = loading.querySelector("p");
const retry = loading.querySelector("button");
loading.querySelector("a").href = guideUrl.href;

const content = document.createElement("div");
content.className = "wiki-help-content";
content.hidden = true;
panel.append(content);
const shadow = content.attachShadow({ mode:"open" });
const chatStyle = document.createElement("link");
chatStyle.rel = "stylesheet";
chatStyle.href = new URL("guia.css?v=painel-direto", import.meta.url).href;
const chat = document.createElement("div");
shadow.append(chatStyle, chat);

let question;
let loadingJob;
let attempts = 0;

document.head.append(style);
document.body.append(launcher, panel);

function focusQuestion() {
  if (!panel.open || !matchMedia("(pointer: fine)").matches) return;
  question?.focus({ preventScroll:true });
}

function loadGuide() {
  if (question || loadingJob) return;
  retry.hidden = true;
  status.textContent = "Carregando o Shogunito…";
  const moduleUrl = new URL("guia.js?v=painel-direto", import.meta.url);
  attempts++;
  if (attempts > 1) moduleUrl.searchParams.set("tentativa", String(attempts));
  const timeout = setTimeout(() => { status.textContent = "O chat está demorando para abrir."; }, 5000);
  loadingJob = import(moduleUrl.href).then(({ mountGuide }) => {
    question = mountGuide(chat, { embedded:true });
    content.hidden = false;
    loading.hidden = true;
    focusQuestion();
  }).catch(error => {
    console.warn("Não foi possível abrir o Shogunito.", error);
    status.textContent = "Não foi possível abrir o chat.";
    retry.hidden = false;
  }).finally(() => {
    clearTimeout(timeout);
    loadingJob = null;
  });
}
retry.addEventListener("click", loadGuide);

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
  panel.showModal();
  launcher.setAttribute("aria-expanded", "true");
  fitViewport();
  if (question) focusQuestion();
  else loadGuide();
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
