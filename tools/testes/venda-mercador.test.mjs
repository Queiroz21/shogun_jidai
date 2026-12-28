// Vender ao mercador: na loja, nas carroças do mapa, e o que as regras do banco recusam.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let uid, j, db;
const id = nome => nome.padEnd(20, "x").slice(0, 20);
const dado = { nome:"Item", descricao:"", icone:"", regiao:"Geral" };
// valor: o que o mercador paga por unidade (null: recusa)
const BOLSA = {
  comprada:[{ nome:"Katana comprada", ranking:"C", type:"Armas", preco:102000 }, 86700],
  barata:[{ nome:"Água", ranking:"E", type:"Material", preco:1000 }, 850],
  feita:[{ nome:"Kunai feita", ranking:"D", type:"Armas", preco:0, quantidade:6 }, 4930],
  ganhaA:[{ nome:"Naginata ganha", ranking:"A", type:"Armas", preco:9999999, quantidade:1 }, 146625],
  farinha:[{ nome:"Farinha", ranking:"E", type:"Material", preco:1250, quantidade:2, catalogId:"basico-farinha" }, 531],
  balcao:[{ nome:"Farinha do balcão", ranking:"E", type:"Material", preco:531, quantidade:4, compradoEm:"Casa" }, 451],
  jogador:[{ nome:"Bento de outro", ranking:"E", type:"Bento", preco:2500, quantidade:1, compradoEm:"Casa", deJogador:true }, 1275],
  antidoto:[{ nome:"Antídoto ganho", ranking:"E", type:"consumivel", preco:0, quantidade:2, catalogId:"antidoto-leve" }, 2125],
  pilula:[{ nome:"Pílula ganha", ranking:"D", type:"Poção", preco:0, quantidade:2, catalogId:"basico-pilula-menor-de-chakra" }, 6375],
  pilulaC:[{ nome:"Rank trocado", ranking:"C", type:"Poção", preco:0, quantidade:2, catalogId:"pomada-avancada" }, 29325],
  missao:[{ nome:"Bento de missão", ranking:"C", type:"Bento", preco:0, quantidade:1 }, 29325],
  caixa:[{ nome:"Preço acima da faixa", ranking:"E", type:"Armas", preco:900000 }, 2125],
  kit:[{ nome:"Kunai do kit", ranking:"E", type:"Armas", preco:0, quantidade:3, kitInicial:true }, null],
  roubada:[{ nome:"Roubada", ranking:"C", type:"Armas", preco:0, quantidade:1, vilaRoubada:"v" }, null],
  caseiro:[{ nome:"Bento caseiro", ranking:"C", type:"Bento", preco:0, quantidade:1, preparadoEm:"Casa" }, null],
  maldita:[{ nome:"Maldita", ranking:"E", type:"Armas", preco:150, mercadoNegro:"1" }, null],
  minerio:[{ nome:"Minério", ranking:"B", type:"minerio", preco:0, quantidade:5 }, null],
  espadaS:[{ nome:"Espada S", ranking:"S", type:"Armas", preco:0, quantidade:1 }, null]
};
const caminho = nome => `player_inventory/${uid}/items/${id(nome)}`;
const repor = async () => {
  for (const [nome, [item]] of Object.entries(BOLSA)) await gravar(caminho(nome), { ...dado, ...item });
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ryous:1000 });
};
const ryous = async () => (await ler(`fichas/${uid}`)).ryous;
before(async () => {
  await limpar();
  uid = await criarConta("vendedora", { ryous:1000 });
  await repor();
  db = comoConta(uid);
  j = await janela("vendedora");
});
after(encerrar);

// Venda feita à mão, sem passar pelas páginas.
const vender = (nome, unidades, valor, { credito = valor, montar, saida = {}, ficha = {} } = {}) => {
  const lote = writeBatch(db), tem = BOLSA[nome][0].quantidade ?? 1;
  lote.update(doc(db, caminho(nome)), { vendaMercador:{ valor, em:serverTimestamp() }, ...(tem === unidades ? { vendido:true, vendidoEm:serverTimestamp() } : { quantidade:tem - unidades }), ...saida });
  lote.update(doc(db, `fichas/${uid}`), { ryous:1000 + credito, ultimaCompra:id(nome), ...ficha });
  montar?.(lote);
  return lote.commit();
};

test("o banco paga exatamente a conta do site em cada tipo de item, e recusa os que o mercador não compra", async () => {
  await j.abrir("loja.html");
  const contas = await j.pagina.evaluate(async itens => {
    const { ofertaDoMercador } = await import("./venda-mercador.js?v=2");
    return itens.map(item => ofertaDoMercador(item));
  }, Object.values(BOLSA).map(([item]) => item));
  for (const [i, [nome, [item, valor]]] of Object.entries(BOLSA).entries()) {
    await repor();
    assert.equal(contas[i].preco ?? null, valor, nome);
    if (valor === null) {
      assert.ok(contas[i].recusa.length > 20, nome);
      for (const tentado of [1, 850, 4930, 29325, 78200]) await assertFails(vender(nome, 1, tentado));
      continue;
    }
    await assertFails(vender(nome, 1, valor + 1));
    await assertFails(vender(nome, 1, valor, { credito:valor * 2 }));
    await assertSucceeds(vender(nome, item.quantidade ?? 1, valor * (item.quantidade ?? 1)));
    assert.equal(await ryous(), 1000 + valor * (item.quantidade ?? 1));
  }
});

test("o banco recusa vender duas vezes, sem entregar, junto com anúncio, doação ou outra ficha", async () => {
  await repor();
  await assertFails(updateDoc(doc(db, `fichas/${uid}`), { ryous:5930, ultimaCompra:id("feita") }));                // sem tirar da bolsa
  await assertFails(vender("feita", 1, 4930, { saida:{ quantidade:6 } }));                                          // não diminuiu
  await assertFails(vender("feita", 1, 4930, { ficha:{ xp:9 } }));
  await assertFails(vender("feita", 2, 9860, { saida:{ usadoEm:id("bento") } }));
  // A mesma saída usada também para um anúncio.
  await assertFails(vender("feita", 2, 9860, { saida:{ divisao:id("nova") }, montar:lote => {
    lote.set(doc(db, caminho("nova")), { ...dado, ...BOLSA.feita[0], quantidade:2, divididoDe:id("feita"), listingId:id("anuncio"), forSale:true });
    lote.set(doc(db, `market_listings/${id("anuncio")}`), { sellerId:uid, status:"active", precoVenda:1, quantidade:2, inventoryItemIds:[id("nova")] });
  } }));
  await assertSucceeds(vender("feita", 6, 29580));
  await assertFails(vender("feita", 6, 29580));                                                                     // já vendido
  await gravar(caminho("feita"), { ...dado, ...BOLSA.feita[0], forSale:true, listingId:"x" });
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ryous:1000 });
  await assertFails(vender("feita", 1, 4930));                                                                      // anunciado
  await repor();
  const outra = comoConta("intrusa"), lote = writeBatch(outra);
  lote.update(doc(outra, caminho("feita")), { vendaMercador:{ valor:4930, em:serverTimestamp() }, quantidade:5 });
  lote.update(doc(outra, `fichas/${uid}`), { ryous:5930, ultimaCompra:id("feita") });
  await assertFails(lote.commit());
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), progressionStatus:"legacy_frozen" });
  await assertFails(vender("feita", 1, 4930));
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), progressionStatus:"active" });
});

test("a mesma unidade não rende ryous e Fama ou AP ao mesmo tempo", async () => {
  await repor();
  const movimento = id("movimento"), fama = valor => ({ fichaId:uid, pontos:valor, movimentoId:movimento, nick:"vendedora", semana:semana(), entregas:1 });
  const semana = () => Math.floor((Date.now() - 356400000) / 604800000);
  const entrega = lote => {
    lote.set(doc(db, `fama/${uid}`), fama(5));
    lote.set(doc(db, `fama/${uid}/historico/${movimento}`), { tipo:"entrega", valor:5, antes:0, depois:5, motivo:"Entregou 1× Kunai", autor:uid, criadoEm:serverTimestamp(), bolsaId:id("feita"), unidades:1 });
  };
  const soEntrega = writeBatch(db);
  soEntrega.update(doc(db, caminho("feita")), { quantidade:5 });
  entrega(soEntrega);
  await assertFails(vender("feita", 1, 4930, { montar:entrega }));
  await assertSucceeds(soEntrega.commit());  // sozinha, a mesma entrega passa
});

const cartao = nome => j.pagina.locator("#meuInventario .item-card", { has:j.pagina.locator(".item-name", { hasText:new RegExp(`^${nome}$`) }) });
const abrirLoja = async () => { await j.abrir("loja.html"); await j.pagina.locator("#meuInventario .item-card").first().waitFor({ state:"attached" }); await j.pagina.click("#aba-vender"); };
test("na loja o mercador vem escolhido, paga na hora e o item sai da bolsa", async () => {
  await repor();
  await abrirLoja();
  assert.match(await cartao("Kunai feita").textContent(), /Mercador paga 4\.930 ryous/);
  await cartao("Kunai feita").getByRole("button").click();
  assert.ok(await j.pagina.locator('[value="mercador"]').isChecked());
  assert.ok(await j.pagina.locator("#precoVenda").isHidden());
  await j.pagina.fill("#qtyVenda", "4");
  assert.match(await j.pagina.locator("#totalVenda").textContent(), /Você recebe 19\.720 ryous \(4\.930 cada\)/);
  j.avisos.length = 0;
  await j.pagina.click("#confirmarVendaBotao");
  await ate(() => j.avisos.length, "resposta da venda");
  assert.match(j.avisos[0], /Vendido ao mercador: 4× Kunai feita por 19\.720/);
  assert.equal(await ryous(), 20720);
  assert.equal((await ler(caminho("feita"))).quantidade, 2);
  assert.equal(await j.pagina.locator("#playerRyous").textContent(), "20720");
});
test("na loja, item recusado explica o motivo e segue para os jogadores; o anúncio continua funcionando", async () => {
  await cartao("Kunai do kit").getByRole("button").click();
  assert.ok(await j.pagina.locator('[value="mercador"]').isDisabled());
  assert.ok(await j.pagina.locator('[value="jogadores"]').isChecked());
  assert.match(await j.pagina.locator("#ofertaMercador").textContent(), /kit inicial/);
  await j.pagina.fill("#precoVenda", "700");
  j.avisos.length = 0;
  await j.pagina.click("#confirmarVendaBotao");
  await ate(() => j.avisos.length, "resposta do anúncio");
  assert.match(j.avisos[0], /anunciada/);
  assert.equal((await listar("market_listings")).find(l => l.itemName === "Kunai do kit").precoVenda, 700);
});

test("a carroça do mapa compra da bolsa com dois toques, e o mercado negro não compra", async () => {
  await repor();
  await gravar(caminho("outraA"), { ...dado, ...BOLSA.barata[0] });
  const rotas = JSON.parse(fs.readFileSync(new URL("../../data/mercadores.json", import.meta.url), "utf8")), rota = rotas[0];
  await gravar("map_routes/perto", { name:"r", type:"trail", createdBy:uid, routeFichaId:uid, travelers:[uid], sceneId:"c", sceneApproved:true, points:rota.pontos.map(([x, y]) => ({ x, y })) });
  await j.abrir("mapa.html");
  await j.pagina.locator(`[data-merchant=${rota.id}]:not([hidden])`).waitFor();
  await j.pagina.evaluate(nome => document.querySelector(`[data-merchant=${nome}]`).click(), rota.id);
  await j.pagina.getByRole("button", { name:"Vender da bolsa" }).click();
  const linha = j.pagina.locator("#merchant-dialog li:visible", { hasText:"Água" });
  await linha.waitFor();
  assert.match(await linha.textContent(), /2 na bolsa.*Vender 1 · 850 ryous.*Vender 2 · 1\.700 ryous/);
  assert.match(await j.pagina.locator(".merchant-empty").textContent(), /Ele não compra \d+ itens/);
  const lote = linha.getByRole("button", { name:/Vender 2/ });
  await lote.click();
  assert.equal(await ryous(), 1000, "o primeiro toque não vende");
  await linha.getByRole("button", { name:"Confirmar venda" }).click();
  await ate(async () => (await ryous()) === 2700, "venda na carroça");
  await j.pagina.locator(".merchant-message", { hasText:"Você vendeu 2× Água por 1.700 ryous." }).waitFor();
  assert.match(await j.pagina.locator(".merchant-purse").textContent(), /2\.700/);
  assert.equal(await linha.count(), 0);
});
