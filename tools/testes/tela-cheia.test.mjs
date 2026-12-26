// Modo tela cheia do mapa mundi, no computador e no celular.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { criarConta, encerrar, janela, limpar } from "./base.mjs";

let pagina, j;
const PRINTS = process.env.PRINTS; // pasta para guardar as imagens, se quiser
const foto = nome => PRINTS && pagina.screenshot({ path:`${PRINTS}/${nome}.png` });
const cheia = () => pagina.evaluate(() => ({ nativa:Boolean(document.fullscreenElement), classe:document.body.classList.contains("map-full") }));
const meio = () => pagina.evaluate(() => {
  const v = document.getElementById("map-viewport"), s = document.getElementById("map-stage");
  return [(v.scrollLeft + v.clientWidth / 2) / s.offsetWidth, (v.scrollTop + v.clientHeight / 2) / s.offsetHeight];
});
const area = () => pagina.evaluate(() => { const r = document.getElementById("map-viewport").getBoundingClientRect(); return [r.width, r.height, innerWidth, innerHeight].map(Math.round); });
async function abrirMapa(width, height) {
  await pagina.setViewportSize({ width, height });
  await j.abrir("mapa.html");
  await pagina.locator("#map-app").waitFor();
  await pagina.locator(".map-clan-pin").first().waitFor({ state:"attached" });
  await pagina.waitForTimeout(1200);
}
async function alternar() { await pagina.click("#toggle-fullscreen"); await pagina.waitForTimeout(900); }
function ocupaTudo([w, h, iw, ih]) { assert.ok(w >= iw - 1 && h >= ih - 1, `mapa ${w}x${h} em tela ${iw}x${ih}`); }

before(async () => { await limpar(); await criarConta("viajante"); j = await janela("viajante"); pagina = j.pagina; });
after(encerrar);

test("computador: o mapa ocupa a tela, mantém o ponto do meio e volta ao normal", async () => {
  await abrirMapa(1366, 768);
  await foto("pc-antes");
  const antes = await area(), centro = await meio();
  await alternar();
  assert.deepEqual(await cheia(), { nativa:true, classe:true });
  ocupaTudo(await area());
  (await meio()).forEach((v, i) => assert.ok(Math.abs(v - centro[i]) < .02, `meio ${v} era ${centro[i]}`));
  await foto("pc-cheia");
  await pagina.click("#toggle-sheet"); await pagina.waitForTimeout(400);
  assert.ok(await pagina.locator("#map-search").isVisible());
  await foto("pc-lista");
  await pagina.click("#toggle-sheet"); await pagina.waitForTimeout(400);
  assert.ok(!await pagina.locator("#map-search").isVisible());
  await pagina.click(".map-layer-toggle:has-text('Filtros')");
  await foto("pc-filtros");
  await pagina.click(".map-layer-toggle:has-text('Filtros')");
  await alternar();
  assert.deepEqual(await cheia(), { nativa:false, classe:false });
  assert.deepEqual(await area(), antes);
});

test("computador com janela baixa: a página rola até o mapa e nenhum botão fica coberto", async () => {
  await abrirMapa(1093, 500);
  await foto("baixa-topo");
  const coberto = seletor => pagina.evaluate(s => { const b = document.querySelector(s), r = b.getBoundingClientRect(); return !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }, seletor);
  for (const seletor of ["#toggle-fullscreen", ".map-layer-toggle"]) assert.equal(await coberto(seletor), false, seletor);
  assert.ok((await area())[1] >= 380);
  await pagina.mouse.move(500, 60); await pagina.mouse.wheel(0, 2000); await pagina.waitForTimeout(500);
  await foto("baixa-rolada");
  const caixa = await pagina.locator("#map-viewport").boundingBox();
  assert.ok(caixa.y >= 0 && caixa.y + caixa.height <= 501, JSON.stringify(caixa));
  assert.equal(await coberto("#zoom-in"), false);
  await pagina.evaluate(() => scrollTo(0, 0));
  await alternar(); ocupaTudo(await area()); await foto("baixa-cheia"); await alternar();
  // volta para a tela dos testes seguintes
  await abrirMapa(1366, 768);
});

test("as janelas abrem por cima e dá para traçar rota em tela cheia", async () => {
  await alternar();
  await pagina.click("#open-route");
  assert.ok(await pagina.locator("#route-name").isVisible());
  await foto("pc-janela");
  await pagina.fill("#route-name", "Teste"); await pagina.click("#route-form [type=submit]");
  assert.ok(await pagina.locator("#route-help").isVisible());
  for (const [x, y] of [[500, 300], [800, 600]]) await pagina.mouse.click(x, y);
  await pagina.locator("#finish-route").waitFor();
  await pagina.waitForTimeout(500);
  await foto("pc-rota");
  await pagina.evaluate(() => document.exitFullscreen());
  await pagina.waitForTimeout(700);
  assert.deepEqual(await cheia(), { nativa:false, classe:false }, "sair pelo navegador desfaz o modo");
});

test("celular em pé e deitado, também sem tela cheia do navegador (iPhone)", async () => {
  const cdp = await pagina.context().newCDPSession(pagina);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled:true, maxTouchPoints:5 });
  for (const [nome, w, h] of [["celular", 390, 780], ["deitado", 780, 370]]) {
    await abrirMapa(w, h);
    assert.ok(await pagina.evaluate(() => matchMedia("(pointer:coarse)").matches));
    await foto(`${nome}-antes`);
    await pagina.evaluate(() => { document.documentElement.requestFullscreen = undefined; document.documentElement.webkitRequestFullscreen = undefined; });
    await alternar();
    assert.deepEqual(await cheia(), { nativa:false, classe:true });
    ocupaTudo(await area());
    await foto(`${nome}-cheia`);
    await pagina.click("#toggle-sheet"); await pagina.waitForTimeout(400);
    await foto(`${nome}-lista`);
    await pagina.click("#toggle-sheet"); await pagina.waitForTimeout(400);
    await pagina.click("#open-route"); await pagina.fill("#route-name", "Teste"); await pagina.click("#route-form [type=submit]");
    for (const [x, y] of [[w * .4, h * .5], [w * .6, h * .6]]) await pagina.mouse.click(x, y);
    await pagina.locator("#finish-route").waitFor(); await pagina.waitForTimeout(500);
    await foto(`${nome}-rota`);
    assert.ok(await pagina.evaluate(() => [...document.querySelectorAll(".map-tools > button")].filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })), "todos os botões cabem na tela");
    assert.ok((await pagina.locator("#route-help").boundingBox()).height < 150, "o aviso da rota não cobre o mapa");
    await pagina.keyboard.press("Escape");
    await pagina.waitForTimeout(300);
    assert.equal((await cheia()).classe, false, "Esc sai");
  }
});
