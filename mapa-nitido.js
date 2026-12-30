// Pintura do mapa mundi em alta resolução, em pedaços de 512 px: baixa só o que está na tela, no detalhe que o zoom pede.
// Longe, o fundo do #map-stage (base.webp, 1536 px) já basta e nenhum pedaço é baixado. Gerador: tools/mapa-mundi/gerar.py
const PASTA = "assets/mapa-mundi", VERSAO = "1", LADO = 512, NIVEIS = [{ z:2, w:3072, h:2048 }, { z:4, w:6144, h:4096 }];
const viewport = document.getElementById("map-viewport"), stage = document.getElementById("map-stage");
const camada = document.createElement("div");
camada.id = "map-nitido"; camada.setAttribute("aria-hidden", "true");
stage.prepend(camada);
const prontos = new Map();

function atualizar() {
  const vista = viewport.getBoundingClientRect(), mapa = stage.getBoundingClientRect();
  if (!mapa.width || !vista.width) return;
  const pontos = mapa.width * Math.min(devicePixelRatio || 1, 2); // acima de 2 o olho não vê a diferença, só o pacote de dados
  const nivel = pontos <= 1700 ? null : NIVEIS.find(n => n.w >= pontos * .9) || NIVEIS.at(-1);
  const usados = new Set();
  if (nivel) {
    const escala = nivel.w / mapa.width, folga = 160;
    const faixa = (ini, fim, total) => [Math.max(0, Math.floor(ini * escala / LADO)), Math.min(Math.ceil(total / LADO) - 1, Math.floor(fim * escala / LADO))];
    const [x0, x1] = faixa(vista.left - mapa.left - folga, vista.right - mapa.left + folga, nivel.w);
    const [y0, y1] = faixa(vista.top - mapa.top - folga, vista.bottom - mapa.top + folga, nivel.h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const id = `${nivel.z}-${x}-${y}`;
      usados.add(id);
      if (prontos.has(id)) continue;
      const img = new Image();
      img.alt = ""; img.draggable = false;
      img.style.cssText = `left:${x * LADO / nivel.w * 100}%;top:${y * LADO / nivel.h * 100}%;width:${LADO / nivel.w * 100}%;height:${LADO / nivel.h * 100}%;z-index:${nivel.z}`;
      img.onload = () => img.decode().catch(() => {}).then(() => { img.classList.add("pronto"); agendar(); }); // só aparece já desenhado
      img.onerror = () => { img.remove(); }; // sem internet: fica o fundo comum
      img.src = `${PASTA}/${id}.webp?v=${VERSAO}`;
      prontos.set(id, img); camada.append(img);
    }
  }
  // Os pedaços do nível anterior só saem quando os novos já apareceram, para o mapa não piscar.
  if ([...usados].some(id => { const img = prontos.get(id); return img.isConnected && !img.classList.contains("pronto"); })) return;
  for (const [id, img] of prontos) if (!usados.has(id)) { img.onload = img.onerror = null; img.remove(); prontos.delete(id); }
}

let espera = 0;
function agendar() { if (!espera) espera = setTimeout(() => { espera = 0; atualizar(); }, 90); }
viewport.addEventListener("scroll", agendar, { passive:true });
new ResizeObserver(agendar).observe(stage);
new ResizeObserver(agendar).observe(viewport);
agendar();
