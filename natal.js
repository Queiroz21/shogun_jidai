// Presente de Natal: abre uma vez por ficha, na primeira página carregada a partir do dia 25/12 (horário de Brasília).
// O crédito já foi feito por tools/natal/presentear.mjs; aqui é só a animação do aviso "presente_natal".
const ABERTURA = Date.parse("2026-12-25T00:00:00-03:00");
export const ehPresente = aviso => ["presente_natal", "presente_natal_adm"].includes(aviso?.type);
export const presenteLiberado = () => Date.now() >= ABERTURA;

const CSS = `
.natal{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden auto;color:#f7ead2;background:radial-gradient(ellipse at 50% 72%,#3a2147 0,#191634 42%,#0a0c1e 100%);font-family:Georgia,"Times New Roman",serif}
.natal:focus{outline:0}
.natal::backdrop{background:#0a0c1e}
.natal[open]{animation:natal-surge .7s ease both}
.natal canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.natal-lua{position:fixed;top:7vh;right:11vw;width:clamp(56px,11vw,120px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fffbea,#f3dfae 70%,#d9bd84);box-shadow:0 0 70px 14px #f3dfae40}
.natal-chao{position:fixed;left:-5%;right:-5%;bottom:0;width:110%;height:24vh}
.natal-palco{position:relative;min-height:100%;box-sizing:border-box;padding:24px 16px;display:grid;place-content:center;justify-items:center;gap:20px;text-align:center}
.natal h2{margin:0;font-size:clamp(25px,6vw,40px);font-weight:400;line-height:1.2;color:#fff3da;text-wrap:balance}
.natal-chamada p{margin:8px 0 0;font-size:17px;color:#d9c8dc}
.natal-embrulho{display:block;padding:0;border:0;background:none;cursor:pointer;width:min(300px,70vw,44vh);animation:natal-cai 1.15s cubic-bezier(.3,0,.5,1) both .25s}
.natal-embrulho svg{display:block;width:100%;overflow:visible}
.natal-embrulho:focus-visible{outline:2px solid #ffd98a;outline-offset:14px;border-radius:20px}
.natal-embrulho g{transform-box:fill-box}
.natal-tudo{transform-origin:50% 100%;animation:natal-treme 3.4s ease-in-out infinite 2s}
.natal-laco-e,.natal-laco-d,.natal-no,.natal-pano-e,.natal-pano-d,.natal-tampa{transition:transform .8s cubic-bezier(.5,0,.3,1),opacity .5s}
.natal-laco-e{transform-origin:100% 90%}.natal-laco-d{transform-origin:0% 90%}
.natal-pano-e{transform-origin:18% 100%}.natal-pano-d{transform-origin:82% 100%}
.natal-luz{opacity:0;transform-origin:50% 100%;transform:scaleY(.2);transition:opacity .5s .95s,transform .7s .95s}
.natal-abrindo .natal-tudo{animation:none}
.natal-abrindo .natal-laco-e{transform:rotate(-75deg) scale(.5);opacity:0}
.natal-abrindo .natal-laco-d{transform:rotate(75deg) scale(.5);opacity:0}
.natal-abrindo .natal-no{transform:translateY(26px) scale(.4);opacity:0}
.natal-abrindo .natal-pano-e{transform:rotate(-78deg) scale(.8,.75);transition-delay:.4s}
.natal-abrindo .natal-pano-d{transform:rotate(78deg) scale(.8,.75);transition-delay:.4s}
.natal-abrindo .natal-tampa{transform:translate(34px,-130px) rotate(28deg);opacity:0;transition-delay:.95s}
.natal-abrindo .natal-luz{opacity:1;transform:none}
.natal-chamada,.natal-embrulho{transition:opacity .45s}
.natal-aberto .natal-chamada,.natal-aberto .natal-embrulho{display:none}
.natal-saindo .natal-chamada{opacity:0}
.natal-botao{padding:13px 26px;border:1px solid #ffd98a;border-radius:4px;background:#a8242f;color:#fff6e2;font:600 17px/1.2 Georgia,serif;cursor:pointer}
.natal-botao:hover{background:#c23340}.natal-botao:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
.natal-rolo{display:none;width:min(580px,100%);color:#3b2116}
.natal-aberto .natal-rolo{display:block}
.natal-vara{position:relative;z-index:1;height:20px;margin:0 -8px;border-radius:10px;background:linear-gradient(#8a3b2c,#5a1f1a 60%,#35110f);box-shadow:0 5px 14px #0009}
.natal-vara::before,.natal-vara::after{content:"";position:absolute;top:2px;width:12px;height:16px;border-radius:4px;background:linear-gradient(#ffe2a0,#b98436)}
.natal-vara::before{left:-9px}.natal-vara::after{right:-9px}
.natal-papel{display:grid;grid-template-rows:0fr;background:linear-gradient(90deg,#d8bd8c,#f5e6c4 9%,#f8ecd0 50%,#f5e6c4 91%,#d8bd8c);transition:grid-template-rows 1.1s cubic-bezier(.3,.1,.2,1)}
.natal-lido .natal-papel{grid-template-rows:1fr}
.natal-texto{overflow:hidden;min-height:0}
.natal-texto>div{padding:26px clamp(20px,6vw,44px) 28px}
.natal-rolo h2{color:#8d1f28;font-size:clamp(23px,5.4vw,32px)}
.natal-rolo p{margin:12px 0 0;font-size:17px;line-height:1.55;text-wrap:pretty}
.natal-feitos{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px 24px;margin-top:20px;text-align:left}
.natal-feitos h3{margin:0;color:#8d1f28;font:600 17px/1.3 Georgia,serif}
.natal-feitos p{margin:4px 0 0;font-size:16px;line-height:1.45}
.natal-ganhos{list-style:none;margin:20px 0 22px;padding:0;border-top:1px solid #b88f5b}
.natal-ganhos li{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:11px 2px;border-bottom:1px solid #b88f5b;font-size:17px;text-align:left}
.natal-ganhos b{font-size:22px;color:#8d1f28;font-variant-numeric:tabular-nums;white-space:nowrap}
.natal-ganhos span{display:flex;align-items:center;gap:10px}
.natal-ganhos img{width:40px;height:40px;object-fit:contain;image-rendering:pixelated}
.natal-assina{display:flex;justify-content:flex-end;align-items:center;gap:16px;margin:0 0 20px;text-align:right}
.natal-rolo .natal-assina p{margin:0;font-size:17px;line-height:1.35;font-style:italic}
.natal-carimbo{flex:none;color:#b3202b;width:84px;transform:rotate(-9deg);mix-blend-mode:multiply}
.natal-lido .natal-carimbo{animation:natal-carimba .4s cubic-bezier(.5,0,.9,.6) 1.5s both}
/* Tela larga: ganhos em duas colunas, para o carimbo caber sem rolar. */
@media (min-width:860px){.natal-rolo{width:min(780px,100%)}.natal-ganhos{display:grid;grid-template-columns:1fr 1fr;column-gap:32px}.natal-ganhos li{min-height:42px}.natal-texto>div{padding-block:20px}}
/* Versão da equipe (ADM): pergaminho azul-noite com ouro. */
.natal-adm .natal-rolo{color:#f1e4c3}
.natal-adm .natal-papel{background:linear-gradient(90deg,#0d1230,#1b2350 9%,#232c60 50%,#1b2350 91%,#0d1230)}
.natal-adm .natal-texto>div{border-inline:2px solid #d9ab52}
.natal-adm .natal-vara{background:linear-gradient(#f3d388,#c08d3a 60%,#805718)}
.natal-adm :is(.natal-rolo h2,.natal-feitos h3,.natal-ganhos b){color:#f6cf7b}
.natal-adm :is(.natal-ganhos,.natal-ganhos li){border-color:#a07c3c}
.natal-adm .natal-carimbo{mix-blend-mode:normal;color:#f3c566}
@keyframes natal-carimba{0%{opacity:0;transform:rotate(-20deg) scale(2.4)}80%{opacity:1;transform:rotate(-9deg) scale(.93)}100%{transform:rotate(-9deg)}}
@keyframes natal-surge{from{opacity:0}}
@keyframes natal-cai{0%{transform:translateY(-90vh) rotate(-9deg)}62%{transform:none}76%{transform:translateY(-26px) rotate(2deg)}88%{transform:none}94%{transform:translateY(-6px)}100%{transform:none}}
@keyframes natal-treme{0%,82%,100%{transform:none}85%{transform:rotate(-3deg)}88%{transform:rotate(3deg)}91%{transform:rotate(-2deg)}95%{transform:rotate(1.5deg)}}
@media (prefers-reduced-motion:reduce){.natal,.natal *{animation:none!important;transition:none!important}}
`;

const EMBRULHO = `<svg viewBox="0 0 300 270" aria-hidden="true">
<defs>
<pattern id="natal-ondas" width="36" height="18" patternUnits="userSpaceOnUse"><g fill="none" stroke="#e9b65a" stroke-width="1.3" opacity=".6"><path d="M0 18a18 18 0 0 1 36 0M6 18a12 12 0 0 1 24 0M12 18a6 6 0 0 1 12 0M-18 9a18 18 0 0 1 36 0M-12 9a12 12 0 0 1 24 0M18 9a18 18 0 0 1 36 0M24 9a12 12 0 0 1 24 0"/></g></pattern>
<linearGradient id="natal-pano" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d5404a"/><stop offset="1" stop-color="#861723"/></linearGradient>
<linearGradient id="natal-pano2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b92c39"/><stop offset="1" stop-color="#6d101c"/></linearGradient>
<linearGradient id="natal-madeira" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e7c790"/><stop offset="1" stop-color="#b98a50"/></linearGradient>
<linearGradient id="natal-raio" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff1bd" stop-opacity=".95"/><stop offset="1" stop-color="#ffd571" stop-opacity="0"/></linearGradient>
</defs>
<ellipse cx="150" cy="258" rx="130" ry="11" fill="#05060f" opacity=".45"/>
<g class="natal-tudo">
<g class="natal-luz"><path d="M78 130 L-10 -150 H310 L222 130Z" fill="url(#natal-raio)"/></g>
<g><rect x="62" y="120" width="176" height="134" rx="4" fill="url(#natal-madeira)"/><path d="M62 160h176M62 206h176" stroke="#a37741" stroke-width="1.2" opacity=".55"/><rect x="134" y="120" width="32" height="134" fill="#a8242f"/><path d="M134 120v134M166 120v134" stroke="#e9b65a" stroke-width="2"/></g>
<g class="natal-tampa"><rect x="60" y="104" width="180" height="24" rx="4" fill="#efd3a0" stroke="#b98a50"/><rect x="134" y="104" width="32" height="24" fill="#bd2e39"/></g>
<g class="natal-pano-e"><path d="M150 80C112 84 56 84 42 128C24 176 28 232 44 254H176C186 200 178 130 150 80Z" fill="url(#natal-pano2)"/><path d="M150 80C112 84 56 84 42 128C24 176 28 232 44 254H176C186 200 178 130 150 80Z" fill="url(#natal-ondas)"/></g>
<g class="natal-pano-d"><path d="M150 80C188 84 244 84 258 128C276 176 272 232 256 254H88C100 190 116 128 150 80Z" fill="url(#natal-pano)"/><path d="M150 80C188 84 244 84 258 128C276 176 272 232 256 254H88C100 190 116 128 150 80Z" fill="url(#natal-ondas)"/><path d="M150 84C116 128 100 190 88 254" fill="none" stroke="#5d0d18" stroke-width="2.5" opacity=".7"/><path d="M158 98C184 122 206 160 212 214M166 96C206 112 236 144 246 186" fill="none" stroke="#5d0d18" stroke-width="2" opacity=".4"/></g>
<g class="natal-laco-e"><path d="M146 82C120 40 78 22 40 34C46 66 92 96 146 90Z" fill="url(#natal-pano)"/><path d="M146 82C120 40 78 22 40 34C46 66 92 96 146 90Z" fill="url(#natal-ondas)"/><path d="M140 84C112 66 84 50 60 44" fill="none" stroke="#5d0d18" stroke-width="2" opacity=".5"/></g>
<g class="natal-laco-d"><path d="M154 82C180 40 222 22 260 34C254 66 208 96 154 90Z" fill="url(#natal-pano)"/><path d="M154 82C180 40 222 22 260 34C254 66 208 96 154 90Z" fill="url(#natal-ondas)"/><path d="M160 84C188 66 216 50 240 44" fill="none" stroke="#5d0d18" stroke-width="2" opacity=".5"/></g>
<g class="natal-no"><path d="M126 78C130 62 170 62 174 78C180 96 168 106 150 106C132 106 120 96 126 78Z" fill="#c23340" stroke="#6d101c" stroke-width="2"/><path d="M138 72C134 84 136 94 142 102M160 70C164 82 162 94 156 102" fill="none" stroke="#6d101c" stroke-width="2" opacity=".6"/></g>
</g></svg>`;
const CHAO = `<svg class="natal-chao" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120C180 60 320 70 520 110S900 150 1200 70V220H0Z" fill="#5a5688"/><path d="M0 170C220 110 420 120 620 150S1000 170 1200 130V220H0Z" fill="#cfd3ec"/><path d="M0 196C260 160 520 176 760 184S1080 184 1200 172V220H0Z" fill="#f3f4ff"/></svg>`;

const CARIMBO = `<svg class="natal-carimbo" viewBox="0 0 100 100" role="img" aria-label="Carimbo da Administração"><g fill="none" stroke="currentColor"><rect x="5" y="5" width="90" height="90" rx="9" stroke-width="5"/><rect x="12" y="12" width="76" height="76" rx="5" stroke-width="1.6"/></g><g fill="currentColor" text-anchor="middle" font-family="Georgia,serif" font-weight="700"><text x="50" y="59" font-size="28" textLength="62">ADM</text><text x="50" y="29" font-size="10" textLength="62">SHOGUN</text><text x="50" y="80" font-size="10" textLength="62">JIDAI</text></g></svg>`;
const el = (tag, props = {}, ...filhos) => { const n = Object.assign(document.createElement(tag), props); n.append(...filhos); return n; };
const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Neve contínua e, na abertura, moedas koban e faíscas saindo da caixa.
function ceu(canvas) {
  const c = canvas.getContext("2d");
  let w, h, quadro, soltas = [], antes = 0;
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
  };
  medir(); addEventListener("resize", medir);
  const flocos = Array.from({ length:Math.min(150, Math.round(w / 7)) }, () => ({ x:Math.random(), y:Math.random(), r:.8 + Math.random() ** 2 * 3.2, f:Math.random() * 7 }));
  const desenhar = t => {
    const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t;
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#fff";
    for (const p of flocos) {
      p.y += (.02 + p.r * .022) * dt; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
      c.globalAlpha = .35 + p.r * .15;
      c.beginPath(); c.arc(p.x * w + Math.sin(t / 1600 + p.f) * 16, p.y * h, p.r, 0, 7); c.fill();
    }
    soltas = soltas.filter(p => p.y < h + 40 && p.vida > 0);
    for (const p of soltas) {
      p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vg * dt; p.vida -= dt;
      c.globalAlpha = Math.min(1, p.vida * 2);
      c.save(); c.translate(p.x, p.y); c.rotate(p.g);
      if (p.moeda) {
        c.scale(Math.cos(p.g * 2) * .75 + .25, 1);
        c.fillStyle = "#f0bd4c"; c.strokeStyle = "#96601a"; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(0, 0, 8, 13, 0, 0, 7); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-4, -4); c.lineTo(4, -4); c.moveTo(-4, 1); c.lineTo(4, 1); c.moveTo(-4, 6); c.lineTo(4, 6); c.stroke();
      } else { c.fillStyle = p.cor; c.fillRect(-2, -5, 4, 10); }
      c.restore();
    }
    c.globalAlpha = 1;
    quadro = requestAnimationFrame(desenhar);
  };
  if (!calmo()) quadro = requestAnimationFrame(desenhar);
  return {
    estourar(x, y) {
      if (calmo()) return;
      for (let i = 0; i < 90; i++) soltas.push({ x, y, vx:(Math.random() - .5) * Math.min(w, 760), vy:-260 - Math.random() * 520, g:Math.random() * 6,
        vg:(Math.random() - .5) * 9, moeda:i % 2 === 0, cor:["#ffe39a", "#e2525c", "#8fc7a0", "#fff"][i % 4], vida:2.6 + Math.random() });
    },
    parar() { cancelAnimationFrame(quadro); removeEventListener("resize", medir); }
  };
}

function contar(alvo, total) {
  const texto = n => `+${n.toLocaleString("pt-BR")}`;
  if (calmo()) { alvo.textContent = texto(total); return; }
  const inicio = performance.now();
  const passo = agora => {
    const k = Math.min(1, (agora - inicio) / 1100);
    alvo.textContent = texto(Math.round(total * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// Só imagem do próprio site.
const iconeSeguro = caminho => /^assets\/[\w/.-]+\.(png|webp)$/.test(caminho || "") ? caminho : "";

// aviso: documento de notifications; nick: nome da ficha que recebeu; aoFechar: marca como visto.
export function mostrarPresente(aviso, nick, aoFechar) {
  if (!document.getElementById("natal-css")) document.head.append(el("style", { id:"natal-css", textContent:CSS }));
  const d = aviso.details || {};
  const canvas = el("canvas");
  const embrulho = el("button", { type:"button", className:"natal-embrulho", innerHTML:EMBRULHO });
  embrulho.setAttribute("aria-label", "Abrir o presente");
  const chamada = el("div", { className:"natal-chamada" }, el("h2", { textContent:nick ? `${nick}, chegou um presente para você` : "Chegou um presente para você" }),
    el("p", { textContent:"Toque no embrulho para desatar o nó." }));

  const numeros = [];
  const linha = (rotulo, total) => { const b = el("b", { textContent:"+0" }); numeros.push([b, total]); return el("li", {}, el("span", { textContent:rotulo }), b); };
  const ganhos = el("ul", { className:"natal-ganhos" });
  if (Number(d.ryous)) ganhos.append(linha("Ryous", Number(d.ryous)));
  if (Number(d.xpAmount)) ganhos.append(linha("XP", Number(d.xpAmount)));
  for (const item of d.itemsAdded || []) {
    const icone = iconeSeguro(item.icone);
    ganhos.append(el("li", {}, el("span", {}, ...(icone ? [el("img", { src:icone, alt:"" })] : []), item.name || item.itemId), el("b", { textContent:`×${Number(item.quantidade) || 1}` })));
  }
  if (d.levelAfter > d.levelBefore) ganhos.append(el("li", {}, el("span", { textContent:"Subiu de nível" }), el("b", { textContent:`${d.levelBefore} para ${d.levelAfter}` })));
  // Texto próprio de cada jogador: de um lado os reportes, do outro a evolução.
  const feitos = [["Seus reportes", d.reportes], ["Sua evolução", d.evolucao], ["Seus jutsus", d.jutsus], ["Nosso obrigado", d.obrigado]].filter(([, texto]) => texto)
    .map(([titulo, texto]) => el("div", {}, el("h3", { textContent:titulo }), el("p", { textContent:texto })));
  const guardar = el("button", { type:"button", className:"natal-botao", textContent:"Guardar o presente" });
  const assinatura = el("div", { className:"natal-assina" }, el("p", {}, `Ass.: ${d.assinatura || "Administração"}`, el("br"), "Shogun Jidai"));
  assinatura.insertAdjacentHTML("beforeend", CARIMBO);
  const rolo = el("section", { className:"natal-rolo" }, el("div", { className:"natal-vara" }),
    el("div", { className:"natal-papel" }, el("div", { className:"natal-texto" }, el("div", {},
      el("h2", { textContent:aviso.title || "Feliz Natal!" }), el("p", { textContent:aviso.message || "" }), ...(feitos.length ? [el("div", { className:"natal-feitos" }, ...feitos)] : []), ganhos, assinatura, guardar))),
    el("div", { className:"natal-vara" }));

  const caixa = el("dialog", { className:d.estilo === "adm" ? "natal natal-adm" : "natal" }, el("div", { className:"natal-lua" }));
  caixa.insertAdjacentHTML("beforeend", CHAO);
  caixa.append(canvas, el("div", { className:"natal-palco" }, chamada, embrulho, rolo));
  caixa.tabIndex = -1;
  caixa.setAttribute("aria-label", "Presente de Natal");
  document.body.append(caixa);
  caixa.showModal();
  const neve = ceu(canvas);
  caixa.focus({ preventScroll:true });

  let aberto = false;
  const mostrarRolo = () => {
    caixa.classList.add("natal-aberto");
    void rolo.offsetHeight; // fixa o rolo fechado antes de desenrolar
    caixa.classList.add("natal-lido");
    numeros.forEach(([alvo, total]) => contar(alvo, total));
    guardar.focus({ preventScroll:true });
  };
  const abrir = () => {
    if (aberto) return;
    aberto = true;
    if (calmo()) { mostrarRolo(); return; }
    caixa.classList.add("natal-abrindo", "natal-saindo");
    setTimeout(() => { const r = embrulho.getBoundingClientRect(); neve.estourar(r.left + r.width / 2, r.top + r.height * .4); }, 1150);
    setTimeout(mostrarRolo, 2500);
  };
  const fechar = () => { neve.parar(); caixa.remove(); aoFechar?.(); };
  embrulho.addEventListener("click", abrir);
  guardar.addEventListener("click", fechar);
  // Esc na primeira tela abre o presente, para ninguém perder o que ganhou; no pergaminho, fecha.
  caixa.addEventListener("cancel", evento => { evento.preventDefault(); if (caixa.classList.contains("natal-aberto")) fechar(); else abrir(); });
}
