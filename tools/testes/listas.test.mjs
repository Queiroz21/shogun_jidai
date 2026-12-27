// Listas de membros e convidados: só quem é da vila lê; a ADM tranca as antigas ao abrir a vila.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { ate, comoConta, criarConta, encerrar, ficha, gravar, janela, ler, limpar, listar } from "./base.mjs";

const CAMPOS = ["members", "memberNicks", "vices", "convidados", "convidadosNicks", "convidadosPor", "convidadosPorId"];
const VILA = { type:"vila", scale:"povoado", x:50, y:50, creatorNick:"lider", color:"azul", visible:true, description:"Vila de teste para as listas." };
let lider, vice, morador, convidado, fora, adm, contaDupla;
const segunda = "ficha-segunda";
const antigas = () => ({ members:[vice, morador, segunda], memberNicks:["vice", "morador"], vices:[vice, "fantasma"], convidados:[convidado], convidadosNicks:["convidado"] });
const certas = () => ({ members:[vice, morador, segunda], memberNicks:["vice", "morador", "segunda"], vices:[vice], convidados:[convidado], convidadosNicks:["convidado"], convidadosPor:[""], convidadosPorId:[""] });
before(async () => {
  await limpar();
  adm = await criarConta("chefe", { admin:true });
  for (const [nome, guarda] of [["lider", v => lider = v], ["vice", v => vice = v], ["morador", v => morador = v], ["convidado", v => convidado = v], ["fora", v => fora = v], ["dupla", v => contaDupla = v]]) guarda(await criarConta(nome, { cla:"Senju" }));
  // Conta com duas fichas: a segunda é a que mora na vila.
  await gravar(`fichas/${segunda}`, ficha(segunda, { nick:"segunda", cla:"Senju", linkedTo:contaDupla, isPrimary:false }));
  await gravar(`user_account_links/${contaDupla}`, { primaryUID:contaDupla, fichas:[contaDupla, segunda], fichaAtiva:segunda });
  await gravar("map_locations/vila", { ...VILA, name:"Vila das Listas", creatorId:lider, ...antigas() });
  await gravar("map_locations/outra", { ...VILA, name:"Outra Vila", x:20, creatorId:lider });
  await gravar("map_region_designs/vila", { locationId:"vila", pieces:[] });
});
after(encerrar);

const interna = uid => getDoc(doc(comoConta(uid), "map_region_designs/vila"));
const listas = uid => getDoc(doc(comoConta(uid), "vila_listas/vila"));
const buscar = (uid, campo, id = uid) => getDocs(query(collection(comoConta(uid), "vila_listas"), where(campo, "array-contains", id)));
const abrirMapa = async nome => { const j = await janela(nome); await j.abrir("mapa.html"); await j.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" }); return j; };
const clicar = j => j.pagina.evaluate(() => document.querySelector('.map-marker[data-id="vila"]').click());

test("antes de trancar, quem é da vila continua vendo por dentro", async () => {
  for (const uid of [lider, vice, morador, convidado, contaDupla]) await assertSucceeds(interna(uid));
  await assertFails(interna(fora));
});
test("a ADM abre a vila e as listas saem de onde todos liam", async () => {
  const j = await abrirMapa("chefe");
  await new Promise(resolve => setTimeout(resolve, 1500));
  assert.ok("members" in await ler("map_locations/vila"), "só a vila aberta é conferida");
  await clicar(j);
  await ate(async () => !("members" in await ler("map_locations/vila")), "listas trancadas");
  const lugar = await ler("map_locations/vila");
  for (const campo of CAMPOS) assert.ok(!(campo in lugar), campo);
  assert.equal(lugar.name, "Vila das Listas");
  assert.deepEqual(await ler("vila_listas/vila"), { ...certas(), memberNicks:["vice", "morador", "Jogador"] });
  assert.equal(await ler("vila_listas/outra"), undefined);
  await j.abrir("mapa.html");
  await j.pagina.locator('.map-marker[data-id="outra"]').waitFor({ state:"attached" });
  await j.pagina.evaluate(() => document.querySelector('.map-marker[data-id="outra"]').click());
  await ate(async () => await ler("vila_listas/outra"), "lista vazia da vila nova");
  assert.deepEqual((await ler("vila_listas/outra")).convidados, []);
  await gravar("vila_listas/vila", certas());
});
test("vila publicada pela ADM já nasce com as listas e as defesas", async () => {
  await gravar("map_submissions/pedido", { ...VILA, name:"Vila Publicada", x:70, status:"pending", createdBy:lider });
  const j = await abrirMapa("chefe");
  const botao = j.pagina.locator('[data-approve="pedido"]:not([data-enemies])');
  await botao.waitFor({ state:"attached" });
  await botao.evaluate(alvo => alvo.click());
  const nova = await ate(async () => (await listar("map_locations")).find(vila => vila.name === "Vila Publicada"), "vila publicada");
  await ate(async () => await ler(`vila_listas/${nova.id}`) && await ler(`vila_indice/${nova.id}`), "listas e defesas da vila nova");
  await ate(async () => (await ler("map_submissions/pedido")).status === "approved", "pedido aprovado");
});
test("só quem é da vila, convidado e ADM lê as listas", async () => {
  for (const uid of [lider, vice, morador, convidado, contaDupla, adm]) { await assertSucceeds(listas(uid)); await assertSucceeds(interna(uid)); }
  await assertFails(listas(fora)); await assertFails(interna(fora));
  await assertFails(getDocs(collection(comoConta(fora), "vila_listas")));
  await assertFails(buscar(fora, "members", morador));
  assert.equal((await buscar(morador, "members")).size, 1);
  assert.equal((await buscar(convidado, "convidados")).size, 1);
  assert.equal((await buscar(contaDupla, "members", segunda)).size, 1);
  assert.equal((await buscar(fora, "members")).size, 0);
});
test("quem pode mudar as listas", async () => {
  const mudar = (uid, dados) => updateDoc(doc(comoConta(uid), "vila_listas/vila"), dados);
  const mais = { members:[...certas().members, fora], memberNicks:[...certas().memberNicks, "fora"] };
  for (const [uid, dados] of [[fora, mais], [morador, mais], [convidado, mais], [vice, { convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] }], [vice, { members:[vice], memberNicks:["vice"] }], [vice, { vices:[vice, morador] }],
    [lider, { members:[fora] }], [lider, { vices:[fora] }], [lider, { cor:"x" }], [lider, { convidadosPor:[], convidadosPorId:[] }]]) await assertFails(mudar(uid, dados));
  await assertFails(updateDoc(doc(comoConta(lider), "map_locations/vila"), { members:[] }));
  await assertFails(updateDoc(doc(comoConta(morador), "map_locations/vila"), { scale:"aldeia" }));
  await assertSucceeds(mudar(vice, mais));
  await assertSucceeds(updateDoc(doc(comoConta(vice), "map_locations/vila"), { scale:"vilarejo" }));
  await assertSucceeds(mudar(lider, { ...certas(), convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] }));
  await assertFails(interna(convidado));
  await assertSucceeds(mudar(lider, certas()));
  await assertFails(setDoc(doc(comoConta(fora), "vila_listas/outra"), certas()));
  await assertFails(setDoc(doc(comoConta(fora), "vila_listas/inventada"), certas()));
  // Vila trancada no meio de uma gravação junto com a escala.
  const db = comoConta(vice), b = writeBatch(db);
  b.set(doc(db, "vila_listas/vila"), mais, { merge:true });
  b.update(doc(db, "map_locations/vila"), { scale:"povoado" });
  await assertSucceeds(b.commit());
  await gravar("vila_listas/vila", certas());
});
test("qualquer morador convida com o próprio nome e só tira os convites dele", async () => {
  await gravar("map_locations/cla-senju", { ...VILA, name:"Base Senju", x:70, creatorId:adm, publishedBy:adm, cla:"Senju" });
  const uchiha = await criarConta("uchiha", { cla:"Uchiha" });
  const vazia = { members:[], memberNicks:[], vices:[], convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] };
  const com = (...convites) => ({ convidados:convites.map(c => c[0]), convidadosNicks:convites.map(c => c[1]), convidadosPor:convites.map(c => c[2]), convidadosPorId:convites.map(c => c[3]) });
  await gravar("vila_listas/cla-senju", vazia);
  const mudar = (uid, dados) => updateDoc(doc(comoConta(uid), "vila_listas/cla-senju"), dados);
  const u = [uchiha, "uchiha"], f = [lider, "lider"];
  await assertFails(mudar(uchiha, com([...u, "uchiha", uchiha])));                              // de fora
  await assertFails(mudar(fora, com([...u, "morador", morador])));                             // em nome de outro
  await assertFails(mudar(fora, com([...u, "morador", fora])));                                // nome falso
  await assertFails(mudar(fora, com([uchiha, "outro nick", "fora", fora])));                   // convidado com nome falso
  await assertFails(mudar(fora, { ...com([...u, "fora", fora]), members:[fora], memberNicks:["fora"] }));
  await assertSucceeds(mudar(fora, com([...u, "fora", fora])));                                 // ninja do clã
  await assertSucceeds(getDoc(doc(comoConta(uchiha), "vila_listas/cla-senju")));
  await assertFails(mudar(uchiha, com([...u, "fora", fora], [...f, "uchiha", uchiha])));       // convidado não convida
  await assertFails(mudar(fora, com([...u, "fora", fora], [...u, "fora", fora])));             // repetido
  await assertFails(mudar(morador, com([...f, "morador", morador])));                          // trocou o convite de outro
  await assertSucceeds(mudar(contaDupla, com([...u, "fora", fora], [...f, "segunda", segunda])));
  await assertFails(mudar(morador, com([...u, "fora", fora])));                                 // tirar o de outro
  await assertFails(mudar(fora, com([...u, "fora", fora])));
  await assertFails(mudar(fora, com()));
  await assertSucceeds(mudar(fora, com([...f, "segunda", segunda])));
  await assertSucceeds(mudar(contaDupla, com()));
  await gravar(`ap_vilas/cla-senju__${fora}`, { vilaId:"cla-senju", fichaId:fora, pontos:-10, banido:true });
  await assertFails(mudar(fora, com([...u, "fora", fora])));                                    // banido
  await semBanimento();
  // Conta com quatro fichas: não pode estourar o limite de consultas do banco.
  await gravar(`user_account_links/${morador}`, { primaryUID:morador, fichas:[morador, "x1", "x2", "x3"] });
  await assertSucceeds(mudar(morador, com([...u, "morador", morador])));
  await gravar("vila_listas/cla-senju", vazia);
});
const semBanimento = () => gravar(`ap_vilas/cla-senju__${fora}`, { vilaId:"cla-senju", fichaId:fora, pontos:0, banido:false });
test("na tela: o ninja do clã convida na base com líder NPC", async () => {
  const j = await janela("fora");
  await j.abrir("mapa.html");
  const entrar = async ({ pagina }) => { await pagina.locator("#map-app").waitFor(); await pagina.evaluate(() => window.SHOGUN_MAP_VIEW.openClan("Senju")); };
  await entrar(j);
  const caixa = j.pagina.locator("#region-guests");
  await caixa.locator("input").fill("uchiha");
  await caixa.locator("form button").click();
  await caixa.locator("li", { hasText:"convite de fora" }).waitFor();
  assert.deepEqual((await ler("vila_listas/cla-senju")).convidadosPorId, [fora]);
  if (process.env.FOTOS) { await caixa.scrollIntoViewIfNeeded(); await j.pagina.screenshot({ path:`${process.env.FOTOS}/convite-morador.png` }); }
  const m = await janela("morador");
  await m.abrir("mapa.html");
  await entrar(m);
  await m.pagina.locator("#region-guests li", { hasText:"convite de fora" }).waitFor();
  assert.equal(await m.pagina.locator("#region-guests li button").count(), 0);
  await caixa.locator("li button").click();
  await ate(async () => !(await ler("vila_listas/cla-senju")).convidados.length, "convite tirado");
});
test("na tela: líder adiciona, promove e tira; primeira lista de uma vila nova", async () => {
  const j = await abrirMapa("lider");
  await clicar(j);
  const caixa = j.pagina.locator("#region-members");
  await caixa.locator("#member-nick").fill("fora");
  // A cor nova redesenha a janela: o nick digitado continua lá.
  await j.pagina.evaluate(() => { document.getElementById("member-nick").dataset.antigo = "1"; document.querySelector("#region-colors button:not(.active)").click(); });
  await j.pagina.waitForFunction(() => { const campo = document.getElementById("member-nick"); return campo && !campo.dataset.antigo; });
  assert.equal(await caixa.locator("#member-nick").inputValue(), "fora");
  await caixa.locator("#member-add").click();
  await ate(async () => (await ler("vila_listas/vila")).members.includes(fora), "membro novo");
  await caixa.locator(`[data-toggle-vice="${fora}"]`).click();
  await ate(async () => (await ler("vila_listas/vila")).vices.includes(fora), "vice novo");
  await caixa.locator(`[data-remove-member="${fora}"]`).click();
  await ate(async () => !(await ler("vila_listas/vila")).members.includes(fora), "membro tirado");
  assert.deepEqual(await ler("vila_listas/vila"), certas());
  if (process.env.FOTOS) await j.pagina.screenshot({ path:`${process.env.FOTOS}/listas-1-lider.png` });
  await j.pagina.reload();
  await j.pagina.locator('.map-marker[data-id="outra"]').waitFor({ state:"attached" });
  await j.pagina.evaluate(() => document.querySelector('.map-marker[data-id="outra"]').click());
  await caixa.locator("#member-nick").fill("morador");
  await caixa.locator("#member-add").click();
  await ate(async () => (await ler("vila_listas/outra"))?.members[0] === morador, "primeiro membro");
  assert.deepEqual(await ler("vila_listas/outra"), { members:[morador], memberNicks:["morador"], vices:[], convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] });
});
test("na tela: a segunda ficha da conta vê a vila e o estoque; quem é de fora acha a vila fechada", async () => {
  const j = await abrirMapa("dupla");
  await j.pagina.evaluate(async id => (await import("./ficha-ativa.js")).trocarFicha(id), segunda);
  await j.pagina.waitForLoadState();
  await j.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" });
  await clicar(j);
  await j.pagina.locator("canvas.region-base").waitFor();
  await j.abrir("estoques.html?vila=vila#guild-stock");
  await j.pagina.locator("#stock-village, #guild-village, select").locator("option", { hasText:"Vila das Listas" }).first().waitFor({ state:"attached" });
  const f = await abrirMapa("fora");
  await clicar(f);
  await f.pagina.locator("#closed-village[open]").waitFor();
  if (process.env.FOTOS) await f.pagina.screenshot({ path:`${process.env.FOTOS}/listas-2-fora.png` });
});
test("quem rouba sai da lista na mesma gravação", async () => {
  await gravar("guild_stock/vila/items/argila", { quantity:5, movementId:"x" });
  for (const [nome, id, conta] of [["morador", morador, morador], ["dupla", segunda, contaDupla]]) {
    const j = await janela(nome);
    await j.abrir("estoques.html?vila=vila#guild-stock");
    const resultado = await j.pagina.evaluate(async ([fichaId, autor]) => {
      const { db } = await import("./oauth.js");
      const { roubar } = await import("./ap.js?v=ap7");
      const { runTransaction } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      try { return (await runTransaction(db, t => roubar(t, { vilaId:"vila", fichaId, item:{ itemId:"argila", nome:"Argila", rank:"E", tipo:"Material" }, quantidade:1, pontosVistos:0, autor }))).valor; }
      catch (error) { return error.code || error.message; }
    }, [id, conta]);
    assert.equal(typeof resultado, "number", String(resultado));
    assert.ok(!(await ler("vila_listas/vila")).members.includes(id));
  }
  assert.deepEqual(await ler("vila_listas/vila"), { ...certas(), members:[vice], memberNicks:["vice"] });
  await assertFails(interna(morador));
});
