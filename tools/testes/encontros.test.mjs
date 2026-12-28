// Círculos dos encontros da rota: passar o mouse resume, clicar (ou Enter) abre o mapa do trecho com os inimigos.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, limpar, listar } from "./base.mjs";

let ana, adm;
const rota = (nome, uid, points) => gravar(`map_routes/${nome}`, { name:`Rota ${nome}`, type:"trail", createdBy:uid, routeFichaId:uid, travelers:[uid], companheiros:[], start:points[0], end:points.at(-1), points,
  distanceKm:2400, scenePending:true, sceneApproved:false, sceneId:"c", diaSorteio:"2026-12-27" });
before(async () => {
  await limpar();
  ana = await criarConta("ana");
  adm = await criarConta("chefe", { admin:true });
  for (const uid of [ana, adm]) {
    await rota(`terra-${uid}`, uid, [{ x:30, y:60 }, { x:50, y:50 }, { x:50, y:20 }, { x:70, y:35 }, { x:78, y:66 }]);
    await rota(`mar-${uid}`, uid, [{ x:22, y:75 }, { x:43, y:75 }]);
  }
});
after(encerrar);

async function noMapa(nome) {
  const j = await janela(nome), p = j.pagina, erros = [];
  p.on("pageerror", erro => erros.push(erro.message));
  await j.abrir("mapa.html");
  await p.locator(".map-clan-pin").first().waitFor({ state:"attached" });
  await p.locator('[data-route-scope="mine"]').evaluate(botao => botao.click());
  await p.locator(".route-encounter").first().waitFor({ state:"attached" });
  await p.waitForTimeout(800);
  // Um círculo pode cair embaixo do ícone de um lugar, e aí o clique é do lugar: aqui os ícones ficam de fora.
  await p.addStyleTag({ content:"#map-markers, #map-merchants, #map-zones { visibility:hidden !important; } #map-markers *, #map-zones * { pointer-events:none !important; }" });
  return { ...j, erros };
}
const centro = (p, i) => p.locator(".route-encounter").nth(i).evaluate(async pino => {
  const v = document.getElementById("map-viewport"), a = pino.getBoundingClientRect(), b = v.getBoundingClientRect();
  v.scrollBy({ left:a.x - b.x - b.width / 2, top:a.y - b.y - b.height / 2, behavior:"instant" });
  await new Promise(pronto => setTimeout(pronto, 200));
  const r = pino.getBoundingClientRect();
  return { x:r.x + r.width / 2, y:r.y + r.height / 2, texto:pino.getAttribute("aria-label") };
});
async function conferir(j, i, arquivo) {
  const p = j.pagina, quadro = p.locator("#route-tooltip"), ponto = await centro(p, i);
  const [, rank, papeis] = /rank (\w) \(([^)]+)\)/.exec(ponto.texto), quantos = papeis.split(", ").length;
  await p.mouse.move(ponto.x, ponto.y + 90);
  await p.mouse.move(ponto.x, ponto.y);
  await quadro.waitFor();
  assert.match(await quadro.textContent(), new RegExp(`rank ${rank}${papeis}`));
  await p.mouse.click(ponto.x, ponto.y);
  await p.locator("#region-dialog[open] #region-title", { hasText:`rank ${rank}` }).waitFor();
  await p.locator("canvas.region-collect-layer").waitFor({ state:"attached" });
  assert.ok(await quadro.isHidden());
  // Conta os inimigos passando o mouse em todos os quadrados; o espectro do rank A ocupa 3x3.
  const { inimigos, vazios, visivel } = await p.evaluate(async () => {
    await new Promise(pronto => setTimeout(pronto, 300));
    const dica = document.getElementById("region-label-tip"), linha = document.getElementById("region-tile-info"), v = document.getElementById("region-viewport").getBoundingClientRect(), achados = new Set();
    let vazios = 0, visivel = false;
    for (const item of document.querySelectorAll("#region-grid .region-tile")) {
      item.dispatchEvent(new PointerEvent("pointermove", { bubbles:true, pointerType:"mouse" }));
      if (dica.hidden) vazios++;
      else if (/⚔/.test(dica.dataset.name)) {
        const r = item.getBoundingClientRect();
        achados.add(`${dica.style.getPropertyValue("--lx")},${dica.style.getPropertyValue("--ly")} ${linha.textContent}`.split(" ")[0]);
        visivel ||= r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom;
      }
    }
    return { inimigos:achados.size, vazios, visivel };
  });
  assert.equal(inimigos, quantos, `${ponto.texto}: todos os inimigos no mapa`);
  assert.equal(vazios, 0);
  assert.equal(/Grande Mar/.test(ponto.texto), /Alto-mar/.test(await p.locator("#region-biome").textContent()));
  assert.ok(visivel, "a janela abre em cima dos inimigos");
  assert.ok(await p.locator("#region-editor").isHidden(), "não dá para construir no encontro");
  assert.ok(await p.locator("#make-village").count() === 0 && await p.locator("#delete-location").isHidden());
  if (process.env.FOTOS) await p.screenshot({ path:`${process.env.FOTOS}/${arquivo}.png` });
  await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach(janela => janela.close()));
}

test("cada círculo abre o trecho com os inimigos dele, em terra e no mar", { timeout:120000 }, async () => {
  const j = await noMapa("ana"), p = j.pagina, total = await p.locator(".route-encounter").count();
  assert.ok(total >= 4);
  for (let i = 0; i < total; i++) await conferir(j, i, `enc-${i}`);
  await p.setViewportSize({ width:390, height:780 });
  await p.waitForTimeout(400);
  await conferir(j, 0, "enc-celular");
  assert.deepEqual(j.erros, []);
  await j.fechar();
});

test("ADM só olha; no teclado funciona; traçando rota, o clique marca o ponto", { timeout:120000 }, async () => {
  const antes = (await listar("map_region_designs")).length, j = await noMapa("chefe"), p = j.pagina;
  await conferir(j, 0, "enc-adm");
  await p.locator(".route-encounter").first().focus();
  await p.waitForTimeout(300);
  await p.keyboard.press("Enter");
  await p.locator("#region-dialog[open]").waitFor();
  await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach(janela => janela.close()));
  await p.click("#open-route");
  await p.fill("#route-name", "Outra");
  await p.click("#route-form [type=submit]");
  await p.locator(".route-encounter").first().dispatchEvent("click", { bubbles:true });
  await ate(async () => await p.locator(".route-draft-point").count() === 1, "ponto da rota");
  assert.equal((await listar("map_region_designs")).length, antes);
  assert.deepEqual(j.erros, []);
  await j.fechar();
});
