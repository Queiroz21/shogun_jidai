// Restaurante e casa de chá: comprar, cozinhar e receber o bento da missão.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, Timestamp, updateDoc } from "firebase/firestore";
import { ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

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
  // Pedido no formato antigo, sem "aceitaEm": vale pela data do envio.
  await gravar("xp_requests/cena", { requesterId:uid, status:"completed", createdAt:Timestamp.now(), missao:{ id:missao.id, fichaId:uid } });
  const antes = (await bentos()).length;
  await balcao();
  await ate(async () => (await ler(`fichas/${uid}`)).missaoParada.aberta === null, "missão encerrada");
  assert.equal((await bentos()).length, antes + 1);
});

const estado = async () => (await ler(`fichas/${uid}`)).missaoParada;
const aceitar = async () => {
  await balcao();
  await j.pagina.getByRole("button", { name:"Aceitar missão" }).click();
  return ate(async () => (await estado()).aberta, "missão aceita");
};
const enviar = (cena, missao, status = "pending") => gravar(`xp_requests/${cena}`, { requesterId:uid, status, createdAt:Timestamp.now(),
  missao:{ id:missao.id, fichaId:uid, aceitaEm:missao.aceitaEm } });

test("com a cena enviada, a casa oferece outra missão, até 2 esperando a ADM", async () => {
  const primeira = await aceitar();
  await enviar("espera1", primeira);
  const segunda = await aceitar();
  assert.notEqual(segunda.id, primeira.id);
  assert.deepEqual(Object.keys((await estado()).esperando), [primeira.id]);
  await enviar("espera2", segunda);
  await balcao();
  await j.pagina.getByText("Você já tem 2 missões esperando a ADM").waitFor();
  assert.equal(await j.pagina.locator(".kitchen-waiting p").count(), 2);
  assert.equal(await j.pagina.getByRole("button", { name:"Aceitar missão" }).count(), 0);
  // A ADM aprova a primeira: o bento chega e a vaga abre.
  const antes = (await bentos()).length;
  await enviar("espera1", primeira, "completed");
  await balcao();
  await j.pagina.getByRole("button", { name:"Aceitar missão" }).waitFor();
  assert.equal((await bentos()).length, antes + 1);
  const agora = await estado();
  assert.deepEqual(Object.keys(agora.esperando), [segunda.id]);
  assert.ok(agora.voltam[primeira.id] > Date.now() + 29 * 864e5);
});

test("a missão encerrada volta depois de 30 dias, e a cena antiga não paga de novo", async () => {
  const antes = await estado(), feita = (await ler("xp_requests/espera1")).missao.id, missao = { ...Object.values(antes.esperando)[0], id:feita, aceitaEm:Date.now() };
  delete missao.cenaId;
  const db = comoConta(uid), gravarEstado = missaoParada => updateDoc(doc(db, "fichas", uid), { missaoParada });
  await assertFails(gravarEstado({ ...antes, aberta:missao }));
  await assertFails(gravarEstado({ ...antes, voltam:{} }));
  const vencida = { ...antes, voltam:{ ...antes.voltam, [feita]:Date.now() - 1000 } };
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), missaoParada:vencida });
  await assertFails(gravarEstado({ ...vencida, aberta:{ ...missao, aceitaEm:Date.now() - 40 * 864e5 } }));
  await assertSucceeds(gravarEstado({ ...vencida, aberta:missao }));
  await assertFails(gravarEstado({ ...vencida, aberta:null, esperando:{ ...vencida.esperando, [feita]:{ ...missao, cenaId:"nao-existe" } } }));
  // A cena da vez anterior continua aprovada no banco, mas não conta para esta.
  const quantos = (await bentos()).length;
  await balcao();
  await j.pagina.getByRole("button", { name:/Desistir/ }).waitFor();
  assert.equal((await bentos()).length, quantos);
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), missaoParada:{ ...antes, esperando:{} } });
});

test("dá para desistir de uma missão", async () => {
  await balcao();
  await j.pagina.getByRole("button", { name:"Aceitar missão" }).click();
  const desistir = j.pagina.getByRole("button", { name:/Desistir/ });
  await desistir.click();
  await desistir.click();
  await ate(async () => { const m = (await ler(`fichas/${uid}`)).missaoParada; return m.aberta === null && m.livreEm > Date.now(); }, "desistência");
});
