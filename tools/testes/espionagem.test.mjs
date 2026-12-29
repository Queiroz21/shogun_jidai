// Vila fechada e espionagem: o que o banco mostra a quem é de fora e as telas do mapa.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, where, writeBatch } from "firebase/firestore";
import { forca, nivelVisto } from "../../espionagem-regras.js";
import { ATRIBUTOS, ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar } from "./base.mjs";

const PERKS = { mm_3906613667:3, passos_de_cacador:3, camuflagem_de_caca:3 };
const VILA = { type:"vila", name:"Vila do Teste", scale:"povoado", x:50, y:50, creatorId:"", creatorNick:"lider", color:"azul", visible:true, description:"Vila de teste para a espionagem." };
const id = letra => letra.repeat(20);
let lider, morador, espiao, fraco, adm;
const defesas = dados => gravar("vila_defesas/vila", { vigilancia:0, barreira:false, sensor:false, externas:[], ...dados });
const rota = (nome, ficha, dados = {}) => gravar(`map_routes/${nome}`, { name:nome, type:"trail", createdBy:ficha, routeFichaId:ficha, travelers:[ficha], start:{ x:40, y:50 }, end:{ x:50.2, y:50.2 },
  points:[{ x:40, y:50 }, { x:50.2, y:50.2 }], distanceKm:600, scenePending:false, sceneApproved:true, sceneId:"c", ...dados });
before(async () => {
  await limpar();
  adm = await criarConta("chefe", { admin:true });
  lider = await criarConta("lider");
  morador = await criarConta("morador");
  // Com o bônus de 30 do espião: PER 200 = +3; TEC 220 = +4
  espiao = await criarConta("espiao", { cla:"Uchiha", skills:PERKS, atributosBase:{ ...ATRIBUTOS, per:200, agi:180 }, Familia_Invocação:{ Errante:[{ id:"sapo", name:"Sapo" }, { id:"corvos", name:"Corvos" }] } });
  fraco = await criarConta("fraco", { cla:"Uchiha" });
  await gravar("map_locations/vila", { ...VILA, creatorId:lider });
  await gravar("vila_listas/vila", { members:[morador], memberNicks:["morador"], vices:[], convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] });
  await gravar("map_locations/dojo", { type:"dojo", name:"Dojo", x:10, y:10 });
  const pieces = [{ x:20, y:20, type:"v:posto-de-sentinelas" }, { x:30, y:20, type:"v:residencia-do-lider" }];
  for (const lugar of ["vila", "dojo", "pais-exemplo-hinode"]) await gravar(`map_region_designs/${lugar}`, { locationId:lugar, pieces });
  await gravar("map_locations/pais-exemplo-hinode", { ...VILA, name:"Hinode", creatorId:adm, x:20, y:20 });
  await gravar("map_village_lots/vila_1_0", { locationId:"vila", dx:1, dy:0, pieces:[] });
  await gravar("vila_indice/vila", { predios:["posto-de-sentinelas", "residencia-do-lider"], lotes:["vila_1_0"] });
  await gravar("guild_stock/vila/items/madeira", { quantity:5, movementId:"x" });
  await defesas();
  await rota("chegou", espiao);
});
after(encerrar);

const mapa = uid => getDoc(doc(comoConta(uid), "map_region_designs/vila"));
const lote = uid => getDoc(doc(comoConta(uid), "map_village_lots/vila_1_0"));
const estoque = uid => getDocs(collection(comoConta(uid), "guild_stock/vila/items"));
const verDefesas = uid => getDoc(doc(comoConta(uid), "vila_defesas/vila"));
let aviso = 0;
async function espionar(uid, dados = {}, identidade = {}, meio) {
  const db = comoConta(uid), b = writeBatch(db), avisoId = id(String.fromCharCode(65 + aviso++));
  const tentativa = { vilaId:"vila", fichaId:uid, metodo:"longe", forca:3, rotaId:"chegou", avisoId, criadoEm:serverTimestamp(), ...dados };
  b.set(doc(db, `espionagens/vila__${uid}`), tentativa);
  b.set(doc(db, `vigia_vilas/vila/registros/${avisoId}`), { meio:meio ?? (tentativa.metodo === "animal" ? "animal" : "pessoa"), criadoEm:serverTimestamp() });
  b.set(doc(db, `vigia_vilas/vila/identidades/${avisoId}`), { fichaId:uid, nick:"espiao", forca:tentativa.forca, oculto:false, criadoEm:serverTimestamp(), ...identidade });
  await b.commit();
  return avisoId;
}
const esquecer = () => gravar(`espionagens/vila__${espiao}`, { vilaId:"vila", fichaId:espiao, metodo:"longe", forca:3, criadoEm:new Date(Date.now() - 25 * 3600e3) });

test("quem é de fora não lê nada de dentro; moradores, líder e ADM leem", async () => {
  for (const ler of [mapa, lote, estoque, verDefesas]) {
    await assertFails(ler(espiao));
    await assertSucceeds(ler(lider));
    await assertSucceeds(ler(morador));
  }
  for (const ler of [mapa, lote, verDefesas]) await assertSucceeds(ler(adm));
  const db = comoConta(espiao);
  await assertFails(getDocs(query(collection(db, "map_village_lots"), where("locationId", "==", "vila"), limit(200))));
  await assertSucceeds(getDoc(doc(db, "map_region_designs/dojo")));
  await assertSucceeds(getDoc(doc(db, "map_region_designs/pais-exemplo-hinode")));
  await assertSucceeds(getDoc(doc(db, "map_region_designs/base-qualquer")));
});
test("morador ninja do clã do povoado vê por dentro; banido não", async () => {
  await gravar("map_locations/cla-uchiha", { ...VILA, creatorId:adm, cla:"Uchiha" });
  await gravar("map_region_designs/cla-uchiha", { pieces:[] });
  const ver = uid => getDoc(doc(comoConta(uid), "map_region_designs/cla-uchiha"));
  await assertSucceeds(ver(fraco));
  await assertFails(ver(lider));
  await gravar(`ap_vilas/cla-uchiha__${fraco}`, { vilaId:"cla-uchiha", fichaId:fraco, pontos:-10, banido:true });
  await assertFails(ver(fraco));
});
test("convidado do líder vê por dentro, sem o estoque", async () => {
  const convidar = (uid, ids) => setDoc(doc(comoConta(uid), "vila_listas/vila"), { members:[morador], memberNicks:["morador"], vices:[], convidados:ids, convidadosNicks:ids.map(() => "x"), convidadosPor:ids.map(() => "lider"), convidadosPorId:ids.map(() => lider) });
  await assertFails(convidar(fraco, [fraco]));
  await assertFails(convidar(morador, [fraco]));
  await assertSucceeds(convidar(lider, [fraco]));
  await assertSucceeds(mapa(fraco));
  await assertFails(estoque(fraco));
  await assertSucceeds(convidar(lider, []));
  await assertFails(mapa(fraco));
});
test("recusa espionagem falsa", async () => {
  await rota("longe", espiao, { end:{ x:60, y:50 } });
  await rota("semcena", espiao, { scenePending:true, sceneApproved:false });
  await rota("alheia", lider);
  for (const [dados, identidade, meio] of [[{ forca:8 }, { forca:8 }], [{ rotaId:"longe" }], [{ rotaId:"semcena" }], [{ rotaId:"alheia" }], [{ metodo:"animal", familia:"Errante", indice:0 }],
    [{}, { nick:"outro" }], [{}, { oculto:true }], [{}, {}, "animal"], [{ criadoEm:new Date(Date.now() + 9e8) }], [{ fichaId:lider }]]) {
    await assertFails(espionar(espiao, dados, identidade, meio));
  }
  await rota("chegoufraco", fraco);
  await assertFails(espionar(fraco, { forca:forca({ atributosBase:ATRIBUTOS }, "longe"), rotaId:"chegoufraco" }, { nick:"fraco" }));   // sem Olhos de Águia
  await rota("chegoufraco", fraco, { scenePending:true, sceneApproved:false });
});
test("o resultado segue a Vigilância, a barreira e o prazo de 24h", async () => {
  await assertSucceeds(espionar(espiao));
  for (const [vigilancia, ve] of [[0, [1, 1, 1]], [1, [1, 1, 0]], [2, [1, 1, 0]], [3, [1, 0, 0]], [4, [0, 0, 0]]]) {
    await defesas({ vigilancia });
    for (const [i, ler] of [verDefesas, mapa, estoque].entries()) await (ve[i] ? assertSucceeds : assertFails)(ler(espiao));
    await (ve[1] ? assertSucceeds : assertFails)(lote(espiao));
  }
  await defesas({ barreira:true });
  for (const ler of [verDefesas, mapa, lote, estoque]) await assertFails(ler(espiao));
  await defesas();
  await assertFails(espionar(espiao));   // segunda tentativa no mesmo dia
  await esquecer();
  await assertFails(mapa(espiao));
  await assertFails(espionar(espiao, { metodo:"infiltrado", forca:4 }));   // só a AGI conta, sem somar a PER
  await assertSucceeds(espionar(espiao, { metodo:"infiltrado", forca:3 }));
  await esquecer();
  await assertSucceeds(espionar(espiao, { metodo:"animal", familia:"Errante", indice:1 }));
});
test("com 50 o espião já vê vila sem defesa; com 49 não", async () => {
  const novato = await criarConta("novato", { cla:"Uchiha", skills:PERKS, atributosBase:{ ...ATRIBUTOS, per:50 } });
  await rota("chegounovato", novato);
  await assertSucceeds(espionar(novato, { forca:0, rotaId:"chegounovato" }, { nick:"novato" }));
  for (const [vigilancia, ve] of [[0, [1, 1, 0]], [1, [0, 0, 0]]]) {
    await defesas({ vigilancia });
    for (const [i, ler] of [verDefesas, mapa, estoque].entries()) await (ve[i] ? assertSucceeds : assertFails)(ler(novato));
  }
  await defesas();
  const quase = await criarConta("quase", { cla:"Uchiha", skills:PERKS, atributosBase:{ ...ATRIBUTOS, per:49 } });
  await rota("chegouquase", quase);
  await assertFails(espionar(quase, { forca:0, rotaId:"chegouquase" }, { nick:"quase" }));
  await assertSucceeds(espionar(quase, { forca:-1, rotaId:"chegouquase" }, { nick:"quase" }));
  await assertFails(mapa(quase));
  const com = per => forca({ atributosBase:{ per } }, "longe");
  assert.deepEqual([49, 50, 89, 90, 200].map(com), [-1, 0, 0, 1, 3]);
  assert.deepEqual([[0, 0], [0, 1], [1, 1], [2, 1], [3, 0]].map(par => nivelVisto(...par)), [2, 1, 1, 2, 3]);
});
test("sensor: moradores sabem, só o líder vê o nome de quem falhou", async () => {
  const lista = uid => getDocs(query(collection(comoConta(uid), "vigia_vilas/vila/registros"), orderBy("criadoEm", "desc"), limit(10)));
  await esquecer();
  const avisoId = await espionar(espiao);
  const nome = uid => getDoc(doc(comoConta(uid), `vigia_vilas/vila/identidades/${avisoId}`));
  await defesas({ vigilancia:4 });
  await assertFails(lista(morador));
  await assertFails(nome(lider));
  await defesas({ vigilancia:4, sensor:true });
  await assertSucceeds(lista(morador));
  await assertFails(lista(espiao));
  await assertSucceeds(nome(lider));
  await assertFails(nome(morador));
  await defesas({ vigilancia:1, sensor:true });
  await assertFails(nome(lider));
});

async function entrar(nome, largura) {
  const j = await janela(nome);
  if (largura) await j.pagina.setViewportSize(largura);
  await j.abrir("mapa.html");
  await j.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" });
  return j;
}
const clicar = j => j.pagina.locator('.map-marker[data-id="vila"]').dispatchEvent("click");
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;

test("na tela: vila fechada, espionagem e visão por dentro", async () => {
  await gravar(`espionagens/vila__${espiao}`, { vilaId:"outra", fichaId:espiao, forca:0, criadoEm:new Date(0) });
  await defesas({ vigilancia:2, sensor:true, externas:["posto-de-sentinelas", "barreiras-sensoriais"] });
  const de_fora = await entrar("fraco");
  await clicar(de_fora);
  await de_fora.pagina.locator("#closed-village .closed-village-warning").waitFor();
  assert.equal(await de_fora.pagina.locator(".spy-method:enabled").count(), 0);
  assert.equal(await de_fora.pagina.locator("#region-dialog[open]").count(), 0);
  await foto(de_fora, "1-de-fora");
  const j = await entrar("espiao");
  await clicar(j);
  await j.pagina.locator(".spy-method").first().waitFor();
  assert.equal(await j.pagina.locator(".spy-method:enabled").count(), 3);
  await foto(j, "2-metodos");
  await j.pagina.click("[data-metodo=infiltrado]");
  await j.pagina.locator(".spy-enter").waitFor();
  assert.match(await j.pagina.locator("#closed-village-body").textContent(), /Vigilância 2/);
  await foto(j, "3-resultado");
  await j.pagina.click(".spy-enter");
  await j.pagina.locator("#region-spying").waitFor();
  await j.pagina.locator("canvas.region-base").waitFor();
  assert.equal(await j.pagina.locator("#region-members:visible").count(), 0);
  assert.equal(await j.pagina.locator("#region-stock:visible").count(), 0);
  await foto(j, "4-por-dentro");
  await j.pagina.setViewportSize({ width:390, height:844 });
  await j.pagina.locator("#region-spying").waitFor();   // no celular o aviso não some dentro de "Detalhes"
  await foto(j, "7-celular");
});
test("na tela: o líder convida e recebe o aviso do sensor", async () => {
  const j = await janela("lider");
  await j.abrir("perfil.html");
  // Sem locator: o ajudante dos testes fecha os avisos assim que um locator é usado.
  await j.pagina.waitForFunction(() => /O sensor de Vila do Teste disparou.*Uma pessoa de fora/s.test(document.querySelector("dialog.portal-notice-dialog")?.textContent));
  await foto(j, "6-aviso");
  const m = await entrar("lider");
  await clicar(m);
  await m.pagina.locator("#region-guests input").fill("fraco");
  // A janela se redesenha com o mapa: o nick digitado continua lá.
  await m.pagina.evaluate(async () => (await import("./vila-fechada.js?v=convites1")).mostrarConvidados({ id:document.getElementById("region-guests").dataset.vila }, { id:"x", nick:"x", lider:true }, async () => null));
  assert.equal(await m.pagina.locator("#region-guests input").inputValue(), "fraco");
  await m.pagina.reload();
  await m.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" });
  await clicar(m);
  await m.pagina.locator("#region-guests input").fill("fraco");
  await m.pagina.click("#region-guests form button");
  await ate(async () => (await ler("vila_listas/vila"))?.convidados?.[0] === fraco, "convite");
  assert.deepEqual((await ler("vila_listas/vila")).convidadosPor, ["lider"]);
  await m.pagina.locator("#region-guests li", { hasText:"convite de lider" }).waitFor();
  await foto(m, "5-convidados");
  const visita = await entrar("fraco");
  await clicar(visita);
  await visita.pagina.locator("canvas.region-base").waitFor();
});
test("na tela: janela de avisos com rolagem e aba Notificações no perfil", async () => {
  for (let i = 1; i <= 14; i++) await gravar(`notifications/n${i}`, { receiverId:lider, title:`Cena ${i}`, message:`Texto da cena ${i}.`, read:false, createdAt:new Date(Date.now() - i * 36e5),
    details:{ xpAmount:i, ryous:1000, itemsAdded:[{ name:"Kunai", quantidade:2 }] } });
  const j = await janela("lider");
  await j.abrir("perfil.html");
  // Sem locator, para o ajudante dos testes não fechar a janela.
  await j.pagina.waitForFunction(() => document.querySelectorAll(".portal-notice-entry").length > 10);
  assert.ok(await j.pagina.evaluate(() => { const lista = document.querySelector(".portal-notice-list"); return lista.scrollHeight > lista.clientHeight + 50; }));
  assert.ok(await j.pagina.evaluate(() => document.querySelector(".portal-notice-actions").getBoundingClientRect().bottom < innerHeight));
  await foto(j, "8-janela-avisos");
  assert.ok(await j.pagina.evaluate(() => Number(document.getElementById("perfil-avisos-novos").textContent)) > 10);
  await j.pagina.evaluate(() => [...document.querySelectorAll(".portal-notice-actions a")][0].click());
  await j.pagina.locator("#perfil-avisos .aviso-novo").first().waitFor();
  assert.equal(await j.pagina.locator("#perfil-avisos-novos:visible").count(), 0);
  assert.equal(await j.pagina.locator("dialog.portal-notice-dialog[open]").count(), 0);
  await ate(async () => /Cena 14/.test(await j.pagina.locator("#perfil-avisos").textContent()) || (await j.pagina.locator("#perfil-avisos-mais").isVisible() && (await j.pagina.click("#perfil-avisos-mais"), false)), "avisos antigos");
  assert.match(await j.pagina.locator("#perfil-avisos").textContent(), /XP recebido: \+1.*Kunai ×2/s);
  await foto(j, "9-aba-notificacoes");
  await j.pagina.selectOption("#perfil-avisos-filtro", "vila");
  assert.doesNotMatch(await j.pagina.locator("#perfil-avisos").textContent(), /Cena/);
  assert.match(await j.pagina.locator("#perfil-avisos").textContent(), /O sensor de Vila do Teste disparou/);
  await j.pagina.selectOption("#perfil-avisos-filtro", "");
  await j.pagina.setViewportSize({ width:390, height:844 });
  await j.pagina.locator("#profile-tab-notificacoes").evaluate(aba => aba.closest(".profile-tablist").scrollIntoView());
  await foto(j, "10-aba-celular");
  // Ao vivo com a aba aberta: entra na lista, sem janela por cima. Depois de vistos, nada volta.
  await gravar("notifications/agora", { receiverId:lider, title:"Chegou agora", message:"x", read:false, createdAt:new Date() });
  await j.pagina.locator("#perfil-avisos .aviso-novo", { hasText:"Chegou agora" }).waitFor();
  await j.abrir("perfil.html?de-novo");
  await j.pagina.waitForFunction(() => document.getElementById("perfil-avisos").childElementCount > 0 && !document.querySelector(".aviso-contador:not([hidden])"));
  await j.pagina.waitForTimeout(1500);
  assert.equal(await j.pagina.evaluate(() => document.querySelectorAll(".portal-notice-entry").length), 0);
});
test("ADM ao abrir a vila refaz as defesas pelos prédios construídos", async () => {
  const j = await entrar("chefe");
  await j.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" });
  await j.pagina.evaluate(() => document.querySelector('.map-marker[data-id="vila"]').click());
  await ate(async () => (await ler("vila_defesas/vila")).sensor === false && (await ler("vila_defesas/vila")).vigilancia === 1, "defesas");
  assert.deepEqual((await ler("vila_indice/vila")).lotes, ["vila_1_0"]);
});
