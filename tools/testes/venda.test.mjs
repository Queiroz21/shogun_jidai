// Loja e mercado entre jogadores, pelas páginas reais: loja.html e admin.html.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let vendedor, comprador, V, C, A;
const item = (nome, quantidade, extra = {}) => ({ nome, descricao:"", icone:"", preco:1000, ranking:"E", type:"Material", regiao:"Geral", quantidade, ...extra });
const bolsa = async uid => (await listar(`player_inventory/${uid}/items`)).filter(i => !i.vendido);
const total = async (uid, nome, reservado = false) => (await bolsa(uid)).filter(i => i.nome === nome && Boolean(i.forSale) === reservado).reduce((s, i) => s + (i.quantidade ?? 1), 0);
const ryous = async uid => (await ler(`fichas/${uid}`)).ryous;
const anuncio = async nome => (await listar("market_listings")).filter(l => l.itemName === nome).sort((a, b) => b.dateListed.toMillis() - a.dateListed.toMillis())[0];

before(async () => {
  await limpar();
  vendedor = await criarConta("vendedor");
  comprador = await criarConta("comprador", { ryous:9000000 });
  await criarConta("administrador", { admin:true });
  await gravar(`player_inventory/${vendedor}/items/${"a".repeat(20)}`, item("Ferro", 10));
  await gravar(`player_inventory/${vendedor}/items/${"b".repeat(20)}`, item("Ferro", 5));
  await gravar(`player_inventory/${vendedor}/items/${"c".repeat(20)}`, item("Kunai rara", 1));
  [V, C, A] = await Promise.all(["vendedor", "comprador", "administrador"].map(janela));
});
after(async () => { await encerrar(); });

const abrirLoja = async j => { await j.abrir("loja.html"); await j.pagina.locator("#lojaGeral .item-card, .item-card").first().waitFor({ state:"attached" }); await j.pagina.waitForFunction(() => document.querySelector("[onclick^=\"abrirModalCompra\"]")); };
async function anunciar(nome, quantidade, preco) {
  await abrirLoja(V);
  V.avisos.length = 0;
  await V.pagina.evaluate(n => [...document.querySelectorAll("#meuInventario .item-card")].find(c => c.querySelector(".item-name").textContent === n).querySelector("button").click(), nome);
  await V.pagina.locator("#qtyVenda").fill(String(quantidade));
  await V.pagina.locator("#precoVenda").fill(String(preco));
  await V.pagina.click("#modalVenda .btn-confirm");
  await ate(() => V.avisos.length, "resposta do anúncio");
  return V.avisos[0];
}
async function comprar(id, quantidade) {
  await abrirLoja(C);
  C.avisos.length = 0;
  await C.pagina.evaluate(i => window.abrirModalCompra(i, "listing"), id);
  await C.pagina.locator("#qtyCompra").fill(String(quantidade));
  await C.pagina.evaluate(() => window.confirmarCompra());
  await ate(() => C.avisos.length, "resposta da compra");
  return C.avisos[0];
}
async function decidir(acao) {
  const [tx] = (await listar("market_transactions")).filter(t => t.status === "pending");
  await A.abrir("admin.html");
  await A.pagina.waitForFunction(() => window.approveTransaction);
  A.avisos.length = 0;
  await A.pagina.evaluate(([nome, id]) => window[nome](id), [acao, tx.id]);
  await ate(() => A.avisos.length > 1, "resposta da ADM");
  return A.avisos.at(-1);
}

test("compra na loja: desconta os ryous, baixa o estoque e entrega o item", async () => {
  await abrirLoja(C);
  const antes = await ryous(comprador);
  C.avisos.length = 0;
  await C.pagina.evaluate(() => { document.querySelector("[onclick^=\"abrirModalCompra\"]:not([onclick*=listing])").click(); return window.confirmarCompra(); });
  await ate(() => C.avisos.length, "resposta da compra");
  assert.match(C.avisos[0], /✅/);
  const [novo] = await bolsa(comprador);
  assert.equal(await ryous(comprador), antes - novo.preco);
});

test("a farinha da loja vem em saco de 2, e a água diz onde pegar de graça", async () => {
  const jogador = await criarConta("padeiro"), j = await janela("padeiro");
  await abrirLoja(j);
  assert.match(await j.pagina.textContent("#lojaGeralItens"), /De graça em qualquer rio, lago ou poço/);
  await j.pagina.evaluate(() => { window.abrirModalCompra("basico-farinha"); return window.confirmarCompra(); });
  await ate(() => j.avisos.length, "resposta da compra");
  assert.match(j.avisos[0], /✅/);
  assert.equal((await bolsa(jogador))[0].quantidade, 2);
  assert.equal(await ryous(jogador), 48750);
  await j.fechar();
});

test("o fio de aço é vendido por metro", async () => {
  const jogador = await criarConta("armadilheiro"), j = await janela("armadilheiro");
  await abrirLoja(j);
  const cartao = j.pagina.locator("#lojaGeralItens .item-card", { hasText:"Fio de Aço (metro)" });
  assert.match(await cartao.textContent(), /1\.000\s*ryous por metro/);
  if (process.env.FOTOS) { await cartao.scrollIntoViewIfNeeded(); await j.pagina.waitForTimeout(400); await cartao.screenshot({ path:`${process.env.FOTOS}/fio-loja.png` }); }
  for (let metro = 1; metro <= 2; metro++) {
    j.avisos.length = 0;
    await j.pagina.evaluate(() => { window.abrirModalCompra("basico-fio-de-aco"); return window.confirmarCompra(); });
    await ate(() => j.avisos.length, "resposta da compra");
    assert.match(j.avisos[0], /✅/);
    assert.equal(await total(jogador, "Fio de Aço (metro)"), metro);
  }
  assert.equal(await ryous(jogador), 48000);
  await j.fechar();
});

test("loja recusa quem não tem ryous", async () => {
  const pobre = await criarConta("pobre", { ryous:10 });
  const j = await janela("pobre");
  await abrirLoja(j);
  j.avisos.length = 0;
  await j.pagina.evaluate(() => { document.querySelector("[onclick^=\"abrirModalCompra\"]:not([onclick*=listing])").click(); return window.confirmarCompra(); });
  await ate(() => j.avisos.length, "recusa");
  assert.match(j.avisos[0], /❌/);
  assert.equal(await ryous(pobre), 10);
  assert.equal((await bolsa(pobre)).length, 0);
  await j.fechar();
});

test("anunciar parte de uma pilha e juntar duas pilhas", async () => {
  assert.match(await anunciar("Ferro", 12, 100), /anunciada/);
  assert.equal(await total(vendedor, "Ferro"), 3);
  assert.equal(await total(vendedor, "Ferro", true), 12);
  assert.equal((await anuncio("Ferro")).quantidade, 12);
});

test("comprar parte do anúncio fica pendente; a ADM aprova e cada lado recebe o seu", async () => {
  const [antesC, antesV] = [await ryous(comprador), await ryous(vendedor)];
  assert.match(await comprar((await anuncio("Ferro")).id, 4), /Pedido enviado/);
  assert.equal(await ryous(comprador), antesC - 400);
  assert.match(await decidir("approveTransaction"), /✅/);
  assert.equal(await ryous(vendedor), antesV + 400);
  assert.equal(await total(comprador, "Ferro"), 4);
  const l = await anuncio("Ferro");
  assert.deepEqual([l.status, l.quantidade], ["active", 8]);
});

test("ADM rejeita: os ryous voltam e o anúncio continua", async () => {
  const antes = await ryous(comprador);
  assert.match(await comprar((await anuncio("Ferro")).id, 2), /Pedido enviado/);
  assert.match(await decidir("rejectTransaction"), /✅/);
  assert.equal(await ryous(comprador), antes);
  assert.equal((await anuncio("Ferro")).status, "active");
});

test("modificar: retirar o anúncio devolve o item e dá para anunciar com outro preço", async () => {
  await abrirLoja(V);
  V.avisos.length = 0;
  const { id } = await anuncio("Ferro");
  await V.pagina.evaluate(i => window.retirarListing(i), id);
  assert.equal(V.avisos.at(-1), "Anúncio retirado.");
  assert.equal(await total(vendedor, "Ferro"), 11);
  assert.equal(await total(vendedor, "Ferro", true), 0);
  assert.match(await anunciar("Ferro", 11, 250), /anunciada/);
  assert.equal((await anuncio("Ferro")).precoVenda, 250);
});

test("item único: anunciar, comprar inteiro e encerrar o anúncio", async () => {
  assert.match(await anunciar("Kunai rara", 1, 900), /anunciada/);
  assert.match(await comprar((await anuncio("Kunai rara")).id, 1), /Pedido enviado/);
  assert.match(await decidir("approveTransaction"), /✅/);
  assert.equal((await anuncio("Kunai rara")).status, "sold");
  assert.equal(await total(comprador, "Kunai rara"), 1);
  assert.equal(await total(vendedor, "Kunai rara"), 0);
});

test("quem comprou consegue revender", async () => {
  const [antigo] = [V];
  V = C;
  try { assert.match(await anunciar("Kunai rara", 1, 1200), /anunciada/); } finally { V = antigo; }
});

test("quantidade acima da bolsa e compra do próprio anúncio são recusadas", async () => {
  await gravar(`player_inventory/${vendedor}/items/${"d".repeat(20)}`, item("Corda", 2));
  assert.match(await anunciar("Corda", 5, 10), /inválida/);
  const C2 = C; C = V;
  try { assert.match(await comprar((await anuncio("Ferro")).id, 1), /próprio anúncio/); } finally { C = C2; }
});

test("doze pilhas do mesmo item num anúncio só: anunciar, vender e retirar o resto", async () => {
  for (let i = 0; i < 12; i++) await gravar(`player_inventory/${vendedor}/items/${"e".repeat(18)}${10 + i}`, item("Pano", 1));
  assert.match(await anunciar("Pano", 12, 10), /anunciada/);
  assert.match(await comprar((await anuncio("Pano")).id, 5), /Pedido enviado/);
  assert.match(await decidir("approveTransaction"), /✅/);
  await abrirLoja(V);
  await V.pagina.evaluate(i => window.retirarListing(i), (await anuncio("Pano")).id);
  assert.deepEqual([await total(vendedor, "Pano"), await total(comprador, "Pano")], [7, 5]);
});

test("nick com código aparece como texto no painel da ADM", async () => {
  await criarConta("malicioso", { nick:'<img src=x onerror="window.invadido=1">', cla:"<b>x</b>" });
  await A.abrir("admin.html");
  await ate(async () => (await A.pagina.locator("#players-container h3").allTextContents()).some(t => t.includes("onerror")), "lista de jogadores");
  assert.equal(await A.pagina.evaluate(() => window.invadido), undefined);
});
