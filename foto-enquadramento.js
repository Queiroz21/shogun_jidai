// Janela para enquadrar a foto (ficha, cadastro e cão): arrastar, aproximar e salvar em quadrado.
const LADO = 192;
const ZOOM_MAXIMO = 4;
const ZOOM_PARA_MOVER = 1.3; // foto que já cabe inteira só se move se for aproximada antes
const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

const ESTILO = `
.enquadrar-foto { box-sizing: border-box; width: min(24rem, calc(100vw - 1.5rem)); max-height: calc(100dvh - 1rem); margin: auto; padding: 1rem 1.25rem; overflow: auto; border: 1px solid #a781b9; border-radius: 10px; color: #f8eafa; background: #21182e; font: 1rem/1.4 system-ui, sans-serif; text-align: center; }
.enquadrar-foto::backdrop { background: rgba(0, 0, 0, .75); }
.enquadrar-foto h2 { margin: 0 0 .3rem; color: inherit; font: 600 1.25rem/1.3 system-ui, sans-serif; }
.enquadrar-foto p { margin: 0 0 .8rem; color: inherit; font-size: .95rem; }
.enquadrar-foto canvas { display: block; flex: 0 1 min(17rem, 36dvh); min-width: 0; aspect-ratio: 1; border: 3px solid #bc9ad3; border-radius: 8px; box-sizing: border-box; cursor: grab; touch-action: none; }
.enquadrar-foto canvas:active { cursor: grabbing; }
.enquadrar-foto canvas:focus-visible { outline: 3px solid #ffd6a2; outline-offset: 2px; }
.enquadrar-foto label { display: flex; align-items: center; gap: .7rem; margin: 0 0 1rem; color: inherit; }
.enquadrar-foto input { flex: 1; min-width: 0; margin: 0; padding: 0; accent-color: #bc9ad3; }
.enquadrar-foto div { display: flex; gap: .6rem; }
.enquadrar-foto .enquadrar-foto-quadro { align-items: center; justify-content: center; margin: 0 0 .8rem; }
.enquadrar-foto .enquadrar-foto-mover { flex-direction: column; }
.enquadrar-foto button { flex: 1; width: auto; margin: 0; padding: .65rem .8rem; border: 1px solid #a781b9; border-radius: 6px; color: #f8eafa; background: transparent; font: inherit; cursor: pointer; }
.enquadrar-foto .enquadrar-foto-mover button { flex: none; width: 2.9rem; height: 2.9rem; padding: 0; }
.enquadrar-foto button[value="usar"] { background: #6b3f7d; font-weight: 600; }`;

// Foto em pé quase sempre tem o rosto em cima: o quadro começa no topo, não no meio.
export function enquadramentoInicial(largura, altura) {
  const lado = Math.min(largura, altura);
  return { x: (largura - lado) / 2, y: 0, lado };
}

// Devolve a foto em JPEG quadrado, ou null se a pessoa cancelar.
export function enquadrarFoto(image) {
  const largura = image.naturalWidth, altura = image.naturalHeight;
  const maior = Math.min(largura, altura);
  let quadro = enquadramentoInicial(largura, altura);

  const janela = document.createElement("dialog");
  janela.className = "enquadrar-foto";
  janela.setAttribute("aria-labelledby", "enquadrar-foto-titulo");
  janela.innerHTML = `<style>${ESTILO}</style><form method="dialog">
    <h2 id="enquadrar-foto-titulo">Enquadre a foto</h2>
    <p>Arraste a imagem ou use as setas até o rosto ficar no quadro.</p>
    <div class="enquadrar-foto-quadro">
      <canvas width="${LADO * 2}" height="${LADO * 2}" tabindex="0" role="img" aria-label="Foto no quadro. Use as setas do teclado para mover."></canvas>
      <div class="enquadrar-foto-mover">
        <button type="button" data-y="1" aria-label="Subir a foto" title="Subir a foto">▲</button>
        <button type="button" data-y="-1" aria-label="Descer a foto" title="Descer a foto">▼</button>
      </div>
    </div>
    <label>Aproximar <input type="range" min="1" max="${ZOOM_MAXIMO}" step="0.01" value="1"></label>
    <div><button type="button" class="enquadrar-foto-cancelar">Cancelar</button><button value="usar">Usar foto</button></div>
  </form>`;
  const tela = janela.querySelector("canvas");
  const zoom = janela.querySelector("input");

  const pintar = canvas => {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#f2eedc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, quadro.x, quadro.y, quadro.lado, quadro.lado, 0, 0, canvas.width, canvas.height);
  };
  const mudar = (x, y, lado = quadro.lado) => {
    quadro = { x: limitar(x, 0, largura - lado), y: limitar(y, 0, altura - lado), lado };
    pintar(tela);
  };

  // Aproxima mantendo o ponto do meio.
  const aproximar = valor => {
    const lado = maior / valor, sobra = (quadro.lado - lado) / 2;
    mudar(quadro.x + sobra, quadro.y + sobra, lado);
  };
  zoom.oninput = () => aproximar(Number(zoom.value));
  tela.addEventListener("wheel", evento => {
    evento.preventDefault();
    zoom.value = Number(zoom.value) * (evento.deltaY < 0 ? 1.1 : 1 / 1.1);
    aproximar(Number(zoom.value));
  }, { passive: false });

  // Sem sobra naquela direção não há para onde ir: aproxima um pouco e então a foto anda.
  const abrirEspaco = vertical => {
    if ((vertical ? altura : largura) - quadro.lado >= 1) return;
    zoom.value = ZOOM_PARA_MOVER;
    aproximar(ZOOM_PARA_MOVER);
  };
  const passo = (x, y) => {
    abrirEspaco(y !== 0);
    mudar(quadro.x + x * quadro.lado * .04, quadro.y + y * quadro.lado * .04);
  };
  for (const botao of janela.querySelectorAll("[data-y]")) botao.onclick = () => passo(0, Number(botao.dataset.y));

  let arrasto = null;
  tela.onpointerdown = evento => {
    if (arrasto) return;
    arrasto = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, inicioX: evento.clientX, inicioY: evento.clientY };
    tela.setPointerCapture(evento.pointerId);
  };
  tela.onpointermove = evento => {
    if (arrasto?.id !== evento.pointerId) return;
    const totalX = Math.abs(evento.clientX - arrasto.inicioX), totalY = Math.abs(evento.clientY - arrasto.inicioY);
    if (Math.max(totalX, totalY) > 20) abrirEspaco(totalY > totalX);
    const escala = quadro.lado / tela.clientWidth;
    mudar(quadro.x - (evento.clientX - arrasto.x) * escala, quadro.y - (evento.clientY - arrasto.y) * escala);
    arrasto.x = evento.clientX;
    arrasto.y = evento.clientY;
  };
  tela.onpointerup = tela.onpointercancel = evento => { if (arrasto?.id === evento.pointerId) arrasto = null; };
  tela.onkeydown = evento => {
    const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[evento.key] ?? [];
    if (x === undefined) return;
    evento.preventDefault();
    passo(x, y);
  };

  janela.querySelector(".enquadrar-foto-cancelar").onclick = () => janela.close();
  document.body.append(janela);
  pintar(tela);
  janela.showModal();
  tela.focus();
  return new Promise(resolve => {
    janela.onclose = () => {
      janela.remove();
      if (janela.returnValue !== "usar") return resolve(null);
      const saida = document.createElement("canvas");
      saida.width = saida.height = LADO;
      pintar(saida);
      resolve(saida.toDataURL("image/jpeg", .86));
    };
  });
}
