// Cena do balcão em pixel art: barraca de rua com noren, lanternas, panela no fogo e quem cozinha atrás do balcão.
// Tudo é desenhado aqui, numa tela de 240×120; só os ingredientes e o bento usam os sprites de assets/itens.
const W = 240, H = 120;
const INK = "#1d1210", WOOD = ["#5a3422", "#6e4229", "#8a5534", "#b0763f", "#d29a55"];
const CLOTH = { restaurante:["#a8231d", "#c9372b", "#7d1814"], "casa-de-cha":["#2f6b3c", "#3f8a4e", "#214d2b"] };
const VEGETABLE = ["#7ddc5a", "#ff9d45", "#f3ead2"];
// Duração de cada passo do preparo, em segundos, e o que aparece escrito enquanto acontece.
const STEPS = [
  { id:"chop", time:1.5, text:"Tac, tac, tac… cortando os ingredientes." },
  { id:"fire", time:1.7, text:"Fogo alto! Tudo pula na frigideira." },
  { id:"pack", time:1.6, text:"Arrumando cada coisa no seu canto da caixa…" },
  { id:"close", time:.8, text:"Tampa fechada." },
  { id:"show", time:1.6, text:"Prontinho!" }
];
const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

const loadImage = src => new Promise(resolve => {
  if (!src) return resolve(null);
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

export function createStall(canvas) {
  const context = canvas.getContext("2d");
  context.imageSmoothingEnabled = false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let type = "restaurante", woman = false, frame = 0, run = null;

  const box = (x, y, w, h, color) => { context.fillStyle = color; context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // Elipse em degraus, para o traço continuar em quadradinhos.
  const blob = (cx, cy, rx, ry, color) => { for (let y = -ry; y <= ry; y++) { const half = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); box(cx - half, cy + y, half * 2 + 1, 1, color); } };
  const glow = (x, y, radius, color) => {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color); light.addColorStop(1, `${color.slice(0, 7)}00`);
    context.fillStyle = light; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  const steam = (x, y, t, amount, height = 26) => {
    for (let i = 0; i < amount; i++) {
      const life = (t * .45 + i / amount) % 1;
      context.globalAlpha = .5 * Math.sin(life * Math.PI);
      const size = 2 + Math.round(life * 4);
      box(x + Math.sin(life * 7 + i * 2) * 4 - size / 2, y - life * height, size, size, "#fff6e6");
    }
    context.globalAlpha = 1;
  };

  function background() {
    box(0, 0, W, H, WOOD[0]);
    for (let x = 0; x < W; x += 24) { box(x, 0, 1, 84, "#472717"); box(x + 9, 40 + x % 17, 5, 1, "#4d2b1a"); }
    // Prateleira com tigelas e potes.
    box(18, 53, 58, 3, WOOD[2]); box(18, 56, 58, 1, INK);
    box(164, 53, 58, 3, WOOD[2]); box(164, 56, 58, 1, INK);
    for (const [x, color] of [[22, "#c9372b"], [36, "#e9dfc8"], [50, "#3c6e9c"], [64, "#c9372b"]]) { box(x, 46, 11, 4, color); box(x + 2, 50, 7, 3, color); box(x, 46, 11, 1, "#fff2d8"); }
    for (const [x, color] of [[168, "#7a5230"], [180, "#4b7f58"], [192, "#9a6b36"], [205, "#7a3f58"]]) { box(x, 42, 9, 11, color); box(x + 1, 40, 7, 2, "#e9dfc8"); box(x + 2, 45, 2, 5, "#ffffff44"); }
    // Tiras do cardápio na parede.
    for (let i = 0; i < 4; i++) for (const x of [84 + i * 7, 135 + i * 7]) {
      box(x, 33, 5, 15, "#f3e3bd");
      for (let y = 35; y < 46; y += 3) box(x + 1, y, 1 + (x + y) % 3, 1, INK);
    }
  }

  function lantern(x, t, delay) {
    const sway = calm.matches ? 0 : Math.round(Math.sin(t * 1.4 + delay) * 2);
    glow(x + sway, 46, 34, type === "restaurante" ? "#ff8a3c55" : "#ffd27a55");
    box(x, 24, 1, 10, INK);
    blob(x + sway, 45, 8, 10, INK);
    blob(x + sway, 45, 7, 9, type === "restaurante" ? "#e2402e" : "#f0c060");
    blob(x + sway, 45, 3, 8, type === "restaurante" ? "#ff8b4d" : "#ffe7a6");
    for (const y of [39, 45, 51]) box(x + sway - 7, y, 15, 1, "#00000030");
    box(x + sway - 4, 34, 9, 2, INK); box(x + sway - 4, 55, 9, 2, INK); box(x + sway, 57, 1, 5, "#e2402e");
  }

  function noren(t) {
    const [dark, light, fold] = CLOTH[type];
    box(0, 0, W, 5, WOOD[1]); box(0, 5, W, 2, INK); box(0, 7, W, 2, WOOD[3]);
    const width = 46;
    for (let i = 0; i < 5; i++) {
      const left = 5 + i * width;
      for (let x = 0; x < width - 2; x++) {
        const wave = calm.matches ? 0 : Math.sin(t * 2 + (left + x) * .09) * 1.6;
        const end = 28 + wave;
        box(left + x, 9, 1, end - 9, x % 11 > 8 ? fold : x % 11 < 3 ? light : dark);
        box(left + x, end, 1, 1, INK);
      }
      const cy = 18;
      blob(left + 22, cy, 8, 7, "#fbf1dc");
      if (type === "restaurante") {  // tigela com hashis
        box(left + 17, cy, 11, 1, INK); box(left + 18, cy + 1, 9, 3, light); box(left + 20, cy + 4, 5, 1, INK);
        box(left + 24, cy - 5, 1, 5, WOOD[1]); box(left + 26, cy - 5, 1, 5, WOOD[1]); box(left + 19, cy - 1, 4, 1, "#f0b54a");
      } else {  // folha de chá sobre a xícara
        box(left + 18, cy, 8, 4, light); box(left + 26, cy + 1, 2, 2, dark); box(left + 19, cy + 4, 6, 1, INK);
        box(left + 21, cy - 4, 2, 3, dark); box(left + 23, cy - 5, 2, 2, light);
      }
    }
  }

  // Quem cozinha: faixa na testa (ou coque), avental branco e braços que seguem o passo do preparo.
  function cookFigure(t, step) {
    const still = calm.matches;
    const bob = still ? 0 : Math.round(Math.sin(t * (step ? 9 : 2.4)) * (step === "chop" ? 1 : .7));
    const x = 120, y = 36 + bob, hair = woman ? "#3a2430" : "#d8d2c8";
    box(x - 17, y + 25, 34, 26, INK); box(x - 16, y + 25, 32, 26, "#f4efe2");
    box(x - 16, y + 25, 4, 26, "#d9d0bd"); box(x - 3, y + 25, 6, 8, "#e9b98f"); box(x - 5, y + 25, 3, 11, "#cfc5b0"); box(x + 2, y + 25, 3, 11, "#cfc5b0");
    box(x - 11, y + 5, 22, 20, INK); box(x - 10, y + 6, 20, 18, "#f0c39a"); box(x - 10, y + 20, 20, 4, "#dfa97e");
    if (woman) { blob(x, y - 2, 6, 5, INK); blob(x, y - 2, 5, 4, hair); box(x - 11, y + 3, 22, 6, hair); box(x - 11, y + 8, 3, 10, hair); box(x + 8, y + 8, 3, 10, hair); box(x + 5, y - 6, 6, 1, "#ffcf71"); }
    else { box(x - 11, y + 2, 22, 5, "#fbf7ee"); box(x - 11, y + 7, 22, 3, CLOTH[type][1]); box(x - 13, y + 10, 3, 5, hair); box(x + 10, y + 10, 3, 5, hair); box(x - 9, y - 1, 18, 3, "#fbf7ee"); }
    // Olhos sorrindo, bochechas e boca.
    for (const side of [-6, 3]) { box(x + side, y + 13, 1, 1, INK); box(x + side + 1, y + 12, 2, 1, INK); box(x + side + 3, y + 13, 1, 1, INK); }
    box(x - 9, y + 16, 3, 2, "#f09a86"); box(x + 6, y + 16, 3, 2, "#f09a86");
    if (step === "show") box(x - 3, y + 18, 6, 3, "#8c2f28"); else box(x - 2, y + 18, 5, 1, "#8c4a38");
    // Mãos.
    const lift = still ? 0 : step === "chop" ? Math.abs(Math.sin(t * 14)) * 9 : step === "fire" ? Math.sin(t * 9) * 3 : step ? 0 : Math.sin(t * 2.4) * 2;
    const right = step === "show" ? [x + 20, y + 20] : [x + 13, 72 - lift], left = step === "show" ? [x - 24, y + 20] : [x - 17, 73];
    for (const [hx, hy] of [left, right]) { box(hx - 1, hy - 1, 7, 9, INK); box(hx, hy, 5, 4, "#f0c39a"); box(hx, hy + 4, 5, 4, "#f4efe2"); }
    if (step === "chop") { box(right[0] - 1, right[1] + 4, 3, 8, "#dfe8ee"); box(right[0] - 11, right[1] + 6, 11, 6, INK); box(right[0] - 10, right[1] + 7, 11, 4, "#dfe8ee"); }
  }

  function counter(t, step) {
    box(0, 84, W, 3, WOOD[4]); box(0, 87, W, 9, WOOD[3]); box(0, 96, W, 2, INK); box(0, 98, W, 22, WOOD[2]);
    for (let x = 6; x < W; x += 20) { box(x, 98, 1, 22, WOOD[0]); box(x + 7, 104 + x % 9, 6, 1, WOOD[1]); }
    for (const x of [38, 100, 162]) { box(x, 111, 34, 3, CLOTH[type][1]); box(x, 114, 34, 2, CLOTH[type][2]); box(x + 4, 116, 3, 4, INK); box(x + 27, 116, 3, 4, INK); }
    // Panela no fogareiro.
    const flick = calm.matches ? 0 : Math.floor(t * 8) % 2;
    glow(47, 80, 26, "#ff9a3c44");
    box(33, 80, 29, 6, INK); for (let i = 0; i < 6; i++) box(36 + i * 4, 81 + (i + flick) % 2, 2, 4, i % 2 ? "#ffcf4a" : "#ff7a2e");
    box(29, 63, 37, 17, INK); box(30, 64, 35, 15, "#56616b"); box(30, 64, 6, 15, "#76838e"); box(26, 67, 4, 4, INK); box(65, 67, 4, 4, INK); box(30, 63, 35, 2, "#e8b765");
    steam(47, 62, t, 6);
    // Tigela (ou bule) servida para o cliente.
    if (type === "restaurante") { box(186, 76, 27, 2, INK); box(187, 78, 25, 6, "#c9372b"); box(191, 84, 17, 3, "#8e221b"); box(188, 75, 23, 2, "#f0b54a"); box(192, 73, 6, 3, "#fff6e6"); box(194, 74, 2, 1, "#f07f8d"); box(200, 73, 6, 3, "#5f9c4c"); box(207, 66, 1, 10, WOOD[4]); box(210, 66, 1, 10, WOOD[4]); }
    else { blob(198, 78, 11, 8, INK); blob(198, 78, 10, 7, "#4b7f58"); box(195, 68, 7, 3, "#2c5437"); box(208, 74, 7, 3, INK); box(209, 72, 5, 3, "#4b7f58"); box(172, 80, 9, 6, "#f4efe2"); box(172, 80, 9, 1, "#8fbf5a"); }
    steam(199, 72, t + 3, 4, 18);
    if (!step) { box(104, 80, 33, 5, INK); box(105, 80, 31, 4, WOOD[4]); }
  }

  function preparation(step, p, t, sprites) {
    if (step === "chop") {
      box(98, 80, 45, 6, INK); box(99, 80, 43, 4, WOOD[4]);
      for (let i = 0; i < 9; i++) box(101 + i * 3, 77 + i % 2, 2, 3, VEGETABLE[i % 3]);
      for (let i = 0; i < 7; i++) { const life = (t * 2.2 + i / 7) % 1; box(127 + (i - 3) * life * 7, 76 - Math.sin(life * Math.PI) * (12 + i * 2), 2, 2, VEGETABLE[i % 3]); }
    }
    if (step === "fire") {
      const high = 1 + Math.sin(p * Math.PI) * .8;
      glow(120, 74, 55, "#ff8a2e66");
      for (let i = 0; i < 15; i++) {
        const tall = (5 + Math.abs(Math.sin(t * 11 + i * 1.9)) * 9) * high, x = 97 + i * 3;
        box(x, 84 - tall, 3, tall, "#f0492a"); box(x, 84 - tall * .65, 3, tall * .65, "#ff9a2e"); box(x + 1, 84 - tall * .35, 2, tall * .35, "#ffe27a");
      }
      const tilt = Math.round(Math.sin(t * 9) * 2);
      box(99, 74 + tilt, 41, 6, INK); box(100, 74 + tilt, 39, 3, "#4a5059"); box(139, 74 + tilt, 20, 3, INK);
      for (let i = 0; i < 8; i++) { const life = (t * 1.5 + i / 8) % 1; box(104 + i * 4 + Math.sin(i) * 3, 73 - Math.sin(life * Math.PI) * (14 + i % 3 * 6), 3, 3, [...VEGETABLE, "#b5543a"][i % 4]); }
    }
    if (step === "pack" || step === "close") {
      box(92, 74, 57, 12, INK); box(93, 75, 55, 10, "#8e221b"); box(95, 76, 51, 5, "#f7efe0");
      box(120, 75, 1, 6, "#5c1511");
      const total = Math.max(4, sprites.length);
      for (let i = 0; i < total; i++) {
        const fall = step === "close" ? 1 : ease((p - i / total * .75) / .25);
        if (fall <= 0) continue;
        const x = 95 + i * (51 - 13) / (total - 1), y = 22 + fall * 45;
        if (sprites[i]) context.drawImage(sprites[i], Math.round(x), Math.round(y), 14, 14);
        else box(x + 3, y + 5, 8, 7, ["#b5543a", ...VEGETABLE][i % 4]);
      }
      box(92, 81, 57, 5, "#a8231d"); box(92, 85, 57, 1, INK); box(118, 82, 5, 2, "#ffcf71");
      if (step === "close") {
        const y = 40 + ease(p * 1.8) * 32;
        box(90, y, 61, 6, INK); box(91, y + 1, 59, 4, "#c9372b"); box(91, y + 1, 59, 1, "#ef7a63"); box(118, y + 2, 5, 2, "#ffcf71");
        if (p > .5) for (let i = 0; i < 10; i++) { context.globalAlpha = 1 - (p - .5) * 2; blob(120 + (i - 4.5) * (6 + p * 9), 80 - Math.abs(4.5 - i), 3, 3, "#fff6e6"); }
        context.globalAlpha = 1;
      }
    }
    if (step === "show") {
      const rise = ease(p * 2), y = 82 - rise * 9, size = Math.round(18 + rise * 20);
      context.save();
      context.translate(120, y); context.rotate(calm.matches ? 0 : t * .5); context.globalAlpha = .3 * rise;
      context.fillStyle = "#ffd76a";
      for (let i = 0; i < 10; i++) { context.rotate(Math.PI / 5); context.beginPath(); context.moveTo(0, 0); context.lineTo(-12, -150); context.lineTo(12, -150); context.fill(); }
      context.restore();
      glow(120, y, 40, "#fff2b8aa");
      if (sprites.bento) context.drawImage(sprites.bento, Math.round(120 - size / 2), Math.round(y - size / 2), size, size);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4 + .4, far = 24 + rise * 22 + Math.sin(t * 3 + i) * 3, x = 120 + Math.cos(angle) * far * 1.4, sy = y + Math.sin(angle) * far * .6;
        const s = 1 + Math.floor(t * 5 + i) % 3; box(x - s, sy, s * 2 + 1, 1, "#fff6c9"); box(x, sy - s, 1, s * 2 + 1, "#fff6c9");
      }
    }
  }

  function draw(now) {
    const t = now / 1000;
    let step = null, p = 0;
    if (run) {
      let elapsed = (now - run.start) / 1000;
      for (const item of STEPS) if (run.from.includes(item.id)) {
        step = item.id; p = Math.min(1, elapsed / item.time);
        if (elapsed < item.time) break;
        elapsed -= item.time;
      }
      if (run.said !== step) { run.said = step; run.onStep(STEPS.find(item => item.id === step).text); }
    }
    background();
    cookFigure(t, step);
    counter(t, step);
    if (step) preparation(step, p, t, run.sprites);
    lantern(12, t, 0); lantern(228, t, 2);
    noren(t);
    if (run && step === "show" && p >= 1) finish();
  }
  const loop = now => { draw(now); frame = requestAnimationFrame(loop); };
  function finish() { const done = run?.done; run = null; done?.(); }

  return {
    start(options) {
      ({ type, woman } = options);
      if (!CLOTH[type]) type = "restaurante";
      canvas.setAttribute("aria-label", type === "casa-de-cha" ? "Balcão da casa de chá, com chaleira no fogo" : "Balcão do restaurante, com panela no fogo e tigelas fumegando");
      cancelAnimationFrame(frame);
      if (calm.matches) draw(performance.now()); else frame = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(frame); finish(); },
    skip:finish,
    // Sem ingredientes é presente da casa: o bento já sai embrulhado. Com movimento reduzido, mostra só o resultado.
    async cook({ bento, icons, onStep }) {
      const [sprite, ...sprites] = await Promise.all([bento, ...icons].map(loadImage));
      sprites.bento = sprite;
      const from = calm.matches ? ["show"] : icons.length ? STEPS.map(item => item.id) : ["close", "show"];
      return new Promise(done => {
        run = { start:performance.now(), from, sprites, onStep, done };
        if (calm.matches) { draw(run.start + 900); setTimeout(finish, 1200); }
      });
    }
  };
}
