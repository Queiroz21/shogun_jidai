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

test("na avaliação da ADM, cada encontro abre o mesmo lugar com os mesmos inimigos", { timeout:120000 }, async () => {
  await gravar("xp_requests/c", { requesterId:ana, requesterFichaId:ana, requesterNick:"ana", sceneUrl:"https://www.facebook.com/x", summary:"Viagem", status:"pending",
    routeIds:[`terra-${ana}`, `mar-${ana}`], participants:[{ id:ana, nick:"ana", status:"pending" }], createdAt:new Date() });
  const j = await janela("chefe"), p = j.pagina, erros = [], dialogo = p.locator("#rota-encontro[open]");
  p.on("pageerror", erro => erros.push(erro.message));
  await j.abrir("admin.html");
  await p.locator("[data-xp-request]").first().waitFor({ state:"attached" });
  await ate(async () => { await p.locator('[data-tab="xp-requests"]').click(); return p.locator("#xp-requests-list").isVisible(); }, "aba Solicitações XP");
  await p.locator("[data-rota-cena] summary").first().click();
  const itens = p.locator("#xp-requests-list .rota-ver-encontro");
  await itens.first().waitFor();
  const conferirLugar = async (texto, foto) => {
    await dialogo.locator("canvas").waitFor();
    const [, rank, papeis] = /rank (\w) \(([^)]+)\)/.exec(texto), esperado = papeis.split(", ").map(papel => papel.toLowerCase()).sort();
    if (process.env.FOTOS && foto) await p.screenshot({ path:`${process.env.FOTOS}/${foto}.png` });
    const { nomes, vazios, visivel } = await dialogo.locator("canvas").evaluate(canvas => {
      const linha = document.querySelector(".rota-lugar-nome"), r = canvas.getBoundingClientRect(), v = canvas.parentElement.getBoundingClientRect(), quadrados = {};
      let vazios = 0, visivel = false;
      for (let y = 0; y < 50; y++) for (let x = 0; x < 50; x++) {
        const clientX = r.left + (x + .5) * r.width / 50, clientY = r.top + (y + .5) * r.height / 50;
        canvas.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY }));
        const nome = linha.textContent;
        if (!nome) vazios++;
        if (nome.startsWith("⚔")) { quadrados[nome] = (quadrados[nome] || 0) + 1; visivel ||= clientX > v.left && clientX < v.right && clientY > v.top && clientY < v.bottom; }
      }
      return { nomes:quadrados, vazios, visivel };
    });
    // O espectro do rank A ocupa mais de um quadrado, por isso ali só o nome é conferido.
    const vistos = Object.entries(nomes).flatMap(([nome, vezes]) => Array(rank === "A" ? 1 : vezes).fill(nome.replace(/^⚔ (.+?) rank .*/, "$1").toLowerCase())).sort();
    assert.deepEqual(vistos, rank === "A" ? [...new Set(esperado)] : esperado, texto);
    assert.ok(Object.keys(nomes).every(nome => nome.includes(`rank ${rank}`)));
    assert.equal(vazios, 0, `${texto}: nada sem nome`);
    assert.ok(visivel, "abre em cima dos inimigos");
    await dialogo.locator("[data-fechar]").click();
  };
  const total = await itens.count();
  assert.ok(total >= 4);
  for (let i = 0; i < total; i++) { const texto = await itens.nth(i).textContent(); await itens.nth(i).click(); await conferirLugar(texto, `adm-${i}`); }
  // Os ⚔ do desenho da rota também abrem, no recorte e no mapa inteiro; fora deles, o clique amplia.
  const primeiro = await itens.first().textContent();
  if (process.env.FOTOS) await p.locator(".rota-cena").first().screenshot({ path:`${process.env.FOTOS}/adm-rota.png` });
  await p.locator(".rota-mapa [data-encontro='0']").first().dispatchEvent("click", { bubbles:true });
  await conferirLugar(primeiro);
  await p.locator("[data-rota-ampliar]").first().dispatchEvent("click", { bubbles:true });
  await p.locator("#rota-mundo[open] [data-encontro='0']").dispatchEvent("click", { bubbles:true });
  await conferirLugar(primeiro);
  await p.locator("#rota-mundo[open] [data-fechar]").click();
  // O painel ao lado do formulário de avaliar tem os mesmos botões.
  await p.locator("[data-xp-request] button", { hasText:/avaliar|adicionar xp/i }).first().click();
  const noPainel = p.locator("#xp-request-routes-list .rota-ver-encontro");
  await noPainel.first().waitFor();
  assert.equal(await noPainel.count(), total);
  if (process.env.FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path:`${process.env.FOTOS}/adm-painel.png` }); }
  await p.setViewportSize({ width:390, height:780 });
  await noPainel.first().click();
  await conferirLugar(primeiro, "adm-celular");
  assert.deepEqual(erros, []);
  await j.fechar();
});
