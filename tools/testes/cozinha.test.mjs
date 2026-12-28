// Restaurante e casa de chá: comprar, cozinhar e receber o bento da missão.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let uid, j;
const material = nome => ({ nome, ranking:"E", type:"Material", quantidade:2 });
const bentos = async () => (await listar(`player_inventory/${uid}/items`)).filter(i => i.type === "Bento");
const PARADA = { id:"base-parada-tigela-do-tronco", name:"Tigela do Tronco", type:"restaurante" };

before(async () => {
  await limpar();
  uid = await criarConta("cozinheiro");
  j = await janela("cozinheiro");
});
after(encerrar);

async function balcao() {
  await j.abrir("loja.html");
  await j.pagina.evaluate(async ([stop, uid]) => (await import("./cozinha.js")).openKitchen({ stop, area:{ categoria:"fogo" }, uid, fichaId:uid }), [PARADA, uid]);
  await j.pagina.locator("[data-tab=shop]").waitFor();
}

test("compra ingredientes e bento pronto no balcão", async () => {
  await balcao();
  await j.pagina.click("[data-tab=shop]");
  const antes = (await ler(`fichas/${uid}`)).ryous;
  const nomes = await j.pagina.locator(".kitchen-shop li").count();
  for (let i = 0; i < nomes; i++) {
    const linha = j.pagina.locator(".kitchen-shop li").nth(i);
    if (/Rank [DCBA]/.test(await linha.textContent())) continue;
    const botao = linha.getByRole("button");
    if (await botao.isDisabled()) continue;
    const total = (await listar(`player_inventory/${uid}/items`)).length;
    await botao.click();
    await ate(async () => (await listar(`player_inventory/${uid}/items`)).length > total, `compra: ${await linha.textContent()} (${await j.pagina.locator(".kitchen-shop .kitchen-message").textContent()})`);
  }
  assert.equal((await bentos()).length, 1);
  assert.ok((await ler(`fichas/${uid}`)).ryous < antes);
  const farinha = (await listar(`player_inventory/${uid}/items`)).find(i => i.catalogId === "farinha");
  assert.deepEqual([farinha.quantidade, farinha.preco], [2, 531], "um saco de farinha dá para dois bentos");
});

test("prepara o bento e gasta os ingredientes", async () => {
  await gravar(`player_inventory/${uid}/items/${"p".repeat(20)}`, material("Carne de Coelho-Cinzento"));
  await gravar(`player_inventory/${uid}/items/${"q".repeat(20)}`, { ...material("Cogumelo"), catalogId:"cogumelo-palido" });
  await gravar(`player_inventory/${uid}/items/${"r".repeat(20)}`, { ...material("Caixa de Bento Simples"), quantidade:1, usados:1 });
  await balcao();
  const preparar = j.pagina.locator(".kitchen-cook .kitchen-primary");
  const receita = await j.pagina.locator(".kitchen-slots").textContent();
  assert.ok(await preparar.isEnabled(), `faltou ingrediente: ${receita}`);
  await preparar.click();
  await ate(async () => (await bentos()).length === 2, `bento pronto (${await j.pagina.locator(".kitchen-cook .kitchen-message").textContent()})`);
  assert.equal((await ler(`player_inventory/${uid}/items/${"p".repeat(20)}`)).quantidade, 1);
  assert.equal((await ler(`player_inventory/${uid}/items/${"r".repeat(20)}`)).vendido, true);
  assert.deepEqual((await bentos()).find(b => b.preparadoEm).caixa, { id:"caixa-de-bento-simples", usados:2 }, "a caixa vai com o bento");
});

test("missão aceita, aprovada pela ADM, entrega o bento uma vez", async () => {
  await balcao();
  assert.match(await j.pagina.locator(".kitchen-reward").textContent(), /(1\.000|4\.000|10\.000) ryous e Bento.*serve 1 pessoa/);
  await j.pagina.getByRole("button", { name:"Aceitar missão" }).click();
  const missao = (await ate(async () => (await ler(`fichas/${uid}`)).missaoParada?.aberta && ler(`fichas/${uid}`), "missão aberta")).missaoParada.aberta;
  await gravar("xp_requests/cena", { requesterId:uid, status:"completed", missao:{ id:missao.id, fichaId:uid } });
  const antes = (await bentos()).length;
  await balcao();
  await ate(async () => (await ler(`fichas/${uid}`)).missaoParada.aberta === null, "missão encerrada");
  assert.equal((await bentos()).length, antes + 1);
});

test("dá para desistir de uma missão", async () => {
  await balcao();
  await j.pagina.getByRole("button", { name:"Aceitar missão" }).click();
  const desistir = j.pagina.getByRole("button", { name:/Desistir/ });
  await desistir.click();
  await desistir.click();
  await ate(async () => { const m = (await ler(`fichas/${uid}`)).missaoParada; return m.aberta === null && m.livreEm > Date.now(); }, "desistência");
});
