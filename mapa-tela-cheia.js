// Modo tela cheia do mapa mundi. A página inteira vai para a tela cheia, para as janelas (locais, loja, rota) abrirem por cima.
// Onde o navegador não oferece tela cheia (iPhone), o mapa ainda ocupa a página toda, sem menu nem barra.
const button = document.getElementById("toggle-fullscreen");
const viewport = document.getElementById("map-viewport"), stage = document.getElementById("map-stage");
const root = document.documentElement;
const isFull = () => document.body.classList.contains("map-full");
const nativeElement = () => document.fullscreenElement || document.webkitFullscreenElement;

// O ponto do meio do mapa continua no meio quando a área muda de tamanho.
let middle = null, middleTimer;
function rememberMiddle() {
  const view = viewport.getBoundingClientRect(), map = stage.getBoundingClientRect();
  middle = { x:(view.left + view.width / 2 - map.left) / map.width, y:(view.top + view.height / 2 - map.top) / map.height };
  clearTimeout(middleTimer);
  middleTimer = setTimeout(() => { middle = null; }, 700); // a animação do navegador muda o tamanho mais de uma vez
}
new ResizeObserver(() => {
  if (!middle) return;
  viewport.scrollLeft = middle.x * stage.offsetWidth - viewport.clientWidth / 2;
  viewport.scrollTop = middle.y * stage.offsetHeight - viewport.clientHeight / 2;
}).observe(viewport);

function setFull(full) {
  if (full === isFull()) return;
  rememberMiddle();
  document.body.classList.toggle("map-full", full);
  button.querySelector("span").textContent = full ? "Sair da tela cheia" : "Tela cheia";
  window.dispatchEvent(new Event("resize")); // o mapa confere o zoom mínimo para a área nova
}
button.addEventListener("click", async () => {
  const full = !isFull();
  setFull(full);
  try {
    if (full) await (root.requestFullscreen?.({ navigationUI:"hide" }) ?? root.webkitRequestFullscreen?.());
    else if (nativeElement()) await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
  } catch { /* recusado pelo navegador: fica só o mapa ocupando a página */ }
});
// Esc, F11 ou o botão Voltar do Android saem da tela cheia do navegador; o mapa acompanha.
for (const name of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(name, () => { if (!nativeElement()) setFull(false); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && isFull() && !nativeElement() && !document.querySelector("dialog[open]")) setFull(false);
});
