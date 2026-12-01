// Folhas caindo (criação de ficha, login e perfil): mistura de vermelho, preto, azul e roxo,
// devagar e em ritmo calmo. Preenche .auth-leaves / .ficha-leaves; sem movimento se o sistema pedir menos animação.
(() => {
  const CORES = [
    "linear-gradient(145deg, #dc8269, #a2374c 70%, #68253e)",   // vermelho
    "linear-gradient(145deg, #e25b6b, #8e1f35 70%, #4a1020)",   // carmim
    "linear-gradient(145deg, #6a6072, #2a2530 65%, #0e0c12)",   // preto
    "linear-gradient(145deg, #6f9fe0, #315c99 70%, #1b3460)",   // azul
    "linear-gradient(145deg, #b48ae0, #663c90 70%, #3a1f58)",   // roxo
    "linear-gradient(145deg, #d58ac0, #7a3566 70%, #45193b)"    // vinho-rosado
  ];
  const TOTAL = window.matchMedia("(max-width: 600px)").matches ? 12 : 18;
  function encher(caixa) {
    if (caixa.dataset.folhas) return;
    caixa.dataset.folhas = "1";
    caixa.textContent = "";
    for (let i = 0; i < TOTAL; i++) {
      const folha = document.createElement("span");
      const duracao = 22 + Math.random() * 18;            // 22–40 s: queda lenta
      folha.style.setProperty("--left", `${(i + Math.random() * .8) * (100 / TOTAL)}%`);
      folha.style.setProperty("--size", `${.85 + Math.random() * .7}rem`);
      folha.style.setProperty("--duration", `${duracao.toFixed(1)}s`);
      folha.style.setProperty("--delay", `${(-Math.random() * duracao).toFixed(1)}s`);
      folha.style.setProperty("--leaf", CORES[i % CORES.length]);
      folha.style.setProperty("--leaf-opacity", (.34 + Math.random() * .26).toFixed(2));
      caixa.append(folha);
    }
  }
  const iniciar = () => document.querySelectorAll(".auth-leaves, .ficha-leaves").forEach(encher);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
