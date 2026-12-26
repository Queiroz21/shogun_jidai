// Mercadores do mapa mundi: andam pelas rotas, abrem a banca do dia e vendem pelo estoque da loja.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let uid, j;
before(async () => {
  await limpar();
  uid = await criarConta("viajante", { ryous:5000000 });
  j = await janela("viajante");
  await j.abrir("mapa.html");
  await j.pagina.locator(".merchant-card").first().waitFor();
});
after(encerrar);

test("cinco mercadores andam, param nas pontas e voltam", async () => {
  assert.equal(await j.pagina.locator(".merchant-pin").count(), 5);
  const viagem = await j.pagina.evaluate(async () => {
    const { journeyAt } = await import("./mercadores.js?v=mercadores1");
    const inicio = Date.now(), minutos = Array.from({ length:120 }, (_, m) => journeyAt({ id:"mata" }, 1000, inicio + m * 60000));
    return { paradas:minutos.filter(m => m.resting).length, idas:minutos.filter(m => !m.back).length, foraDaRota:minutos.some(m => m.fraction < 0 || m.fraction > 1),
      salto:Math.max(...minutos.slice(1).map((m, i) => Math.abs(m.fraction - minutos[i].fraction))) };
  });
  assert.ok(viagem.paradas > 0 && viagem.idas > 0 && viagem.idas < 120 && !viagem.foraDaRota);
  assert.ok(viagem.salto < .16, `a carroça não pula: ${viagem.salto}`);
});

test("todo dia cada mercador tem uma banca diferente, dentro das faixas de preço", async () => {
  const dias = await j.pagina.evaluate(async () => {
    const m = await import("./mercadores.js?v=mercadores1"), loja = await import("./loja-comum.js?v=mercadores1");
    const { priceBand } = await import("./economia-exploracao.js?v=caixas1");
    const rotas = await (await fetch("data/mercadores.json")).json();
    const catalogo = [...(await loja.readCatalogs).staples, ...await loja.readKitStaples, ...(await loja.readCatalogs).crafted];
    return Array.from({ length:40 }, (_, d) => rotas.map(rota => {
      const banca = m.stallFor(rotas, rota, 20800 + d), itens = m.goodsFor(rota, banca, catalogo, 20800 + d, 10400 + Math.floor(d / 2));
      return { banca:banca.nome, itens:itens.map(i => i.id), deJogador:itens.some(i => i.criador), ranks:itens.map(i => i.ranking),
        preco:itens.every(i => { const [min, max] = priceBand(i.ranking); return Number.isInteger(i.preco) && i.preco >= min && i.preco <= max; }) };
    }));
  });
  for (const dia of dias) {
    assert.equal(new Set(dia.map(b => b.banca)).size, 5);
    for (const b of dia) {
      assert.ok(b.preco && b.itens.length >= 4 && new Set(b.itens).size === b.itens.length, JSON.stringify(b));
      assert.ok(b.ranks.every(r => "EDCB".includes(r)) && !b.deJogador);
    }
  }
  const raros = dias.flat().filter(b => b.ranks.includes("B")).length;
  assert.ok(raros > 15 && raros < 65, `rank B em ${raros} de 200 bancas`);
  assert.ok(new Set(dias.map(dia => dia[0].banca)).size === 5, "as bancas rodam entre os mercadores");
});

test("tocar no mercador abre a banca e a compra cai na bolsa", async () => {
  for (const nome of ["mata", "ilhas"]) {
    const cartao = j.pagina.locator(".merchant-card").nth(nome === "mata" ? 1 : 4);
    await cartao.click();
    await j.pagina.waitForTimeout(900);
    await j.pagina.click(`[data-merchant=${nome}]`);
    const linhas = j.pagina.locator("#merchant-dialog li");
    await linhas.first().waitFor();
    for (let i = 0; i < await linhas.count(); i++) {
      const antes = (await ler(`fichas/${uid}`)).ryous, itens = (await listar(`player_inventory/${uid}/items`)).length;
      const botao = linhas.nth(i).getByRole("button");
      await botao.click();
      assert.equal(await botao.textContent(), "Confirmar compra");
      assert.equal((await ler(`fichas/${uid}`)).ryous, antes, "o primeiro toque não gasta");
      await botao.click();
      await ate(async () => (await listar(`player_inventory/${uid}/items`)).length === itens + 1, `compra de ${await linhas.nth(i).textContent()}: ${await j.pagina.locator(".merchant-message").textContent()}`);
      assert.ok((await ler(`fichas/${uid}`)).ryous < antes);
    }
    await j.pagina.click(".merchant-close");
  }
});

test("sem ryous não compra, e o filtro esconde os mercadores", async () => {
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ryous:10 });
  await j.pagina.locator(".merchant-card").nth(1).click();
  await j.pagina.waitForTimeout(900);
  await j.pagina.click("[data-merchant=mata]");
  await j.pagina.locator("#merchant-dialog li").first().waitFor();
  assert.equal(await j.pagina.locator("#merchant-dialog li button:enabled").count(), 0);
  await j.pagina.click(".merchant-close");
  await j.pagina.click("#map-legend [data-layer=mercadores]");
  assert.equal(await j.pagina.locator(".merchant-pin:visible").count(), 0);
  await j.pagina.click("#map-legend [data-layer=mercadores]");
  assert.equal(await j.pagina.locator(".merchant-pin:visible").count(), 5);
});

test("com a nuvem ligada, só aparece quem está em área descoberta", async () => {
  await gravar("game_data/mapa_nuvem", { ativa:true });
  await j.abrir("mapa.html");
  await j.pagina.locator(".merchant-pin").first().waitFor({ state:"attached" });
  await j.pagina.waitForTimeout(500);
  const visiveis = await j.pagina.locator(".merchant-pin:not([hidden])").count();
  assert.ok(visiveis < 5, `${visiveis} à vista`);
  assert.equal(await j.pagina.locator(".merchant-card:not([hidden])").count(), visiveis);
});
