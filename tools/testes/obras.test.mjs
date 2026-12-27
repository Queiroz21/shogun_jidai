// Obras da vila: prédios que faltam, porcentagem, prioridades do líder e doação direto para um prédio.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, updateDoc } from "firebase/firestore";
import fs from "node:fs";
import { liberado, prediosQueFaltam, receitaDo } from "../../obras-vila.js";
import { proximaEscala, scaleByMembers } from "../../vila-escalas.js";
import { ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let lider, ninja;
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png`, fullPage:true }) : null;
before(async () => {
  await limpar();
  await criarConta("chefe", { admin:true });
  lider = await criarConta("lider");
  ninja = await criarConta("ninja", { cla:"Uchiha" });
  await gravar("map_locations/vila", { type:"vila", name:"Vila das Obras", scale:"povoado", x:50, y:50, creatorId:lider, creatorNick:"lider", color:"azul", members:[ninja], memberNicks:["ninja"], vices:[] });
  await gravar("map_region_designs/vila", { locationId:"vila", pieces:[{ x:5, y:5, type:"v:residencia-do-lider" }, { x:20, y:5, type:"v:sala-do-conselho" }] });
  await gravar("guild_stock/vila/items/argila", { quantity:10, movementId:"x" });
  await gravar(`player_inventory/${ninja}/items/argila1`, { nome:"Argila", catalogId:"argila", ranking:"E", type:"Material", quantidade:9 });
});
after(encerrar);

test("escalas: mesma regra de antes e quanto falta para a próxima", () => {
  for (const [clas, escala] of [[[], "assentamento"], [[9], "assentamento"], [[1, 1], "povoado"], [[4, 3], "povoado"], [[4, 4], "vilarejo"], [[1, 1, 1], "vilarejo"], [[4, 4, 4], "aldeia"], [[1, 1, 1, 1], "aldeia"],
    [[5, 5, 5, 5], "aldeia-oculta"], [[1, 1, 1, 1, 1], "aldeia-oculta"], [Array(6).fill(1), "aldeia-oculta"], [Array(7).fill(1), "pais"]]) assert.equal(scaleByMembers(clas), escala, `${clas}`);
  assert.equal(proximaEscala("povoado", [3, 1]).pct, 66);
  assert.equal(proximaEscala("povoado", [4, 2]).pct, 75);
  assert.equal(proximaEscala("pais", [1]).pct, null);
  assert.equal(proximaEscala("reino", [1]), null);
});
const catalogo = JSON.parse(fs.readFileSync(new URL("../../data/craft.json", import.meta.url))).predios;
test("prédios por fase: mapa e catálogo iguais, nenhum livre, Kage no lugar do Prédio do Líder", () => {
  const doMapa = [...fs.readFileSync(new URL("../../mapa.js", import.meta.url), "utf8").matchAll(/\{ id:"([a-z0-9-]+)", nome:"([^"]+)", fase:(\d), w:\d+, h:\d+, grupo:"([^"]+)"(?:, family:"([a-z0-9-]+)", nivel:(\d))?/g)]
    .map(([, id, nome, fase, grupo, melhora, nivel]) => [id, nome, Number(fase), grupo, melhora, nivel && Number(nivel)]);
  assert.deepEqual(doMapa, catalogo.map(({ id, nome, fase, grupo, melhora, nivel }) => [id, nome, fase, grupo, melhora, nivel]));
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(n => catalogo.filter(({ fase, melhora }) => fase === n && !melhora).length), [3, 11, 10, 12, 9, 8, 4]);
  const nomes = (scale, construidos = [], prioridades) => {
    const { abertos, proximos } = prediosQueFaltam(catalogo, construidos, { scale, prioridades });
    return [abertos, proximos].map(lista => lista.map(({ id }) => id));
  };
  assert.equal(nomes("povoado")[0].length, 14);
  for (const escala of ["povoado", "vilarejo"]) assert.ok(!nomes(escala, ["predio-do-lider"])[0].includes("predio-do-kage"), escala);
  assert.ok(nomes("vilarejo", ["predio-do-lider"])[1].includes("predio-do-kage"));
  assert.ok(nomes("aldeia", ["predio-do-lider"])[0].includes("predio-do-kage"));
  assert.ok(!nomes("aldeia", ["predio-do-kage"])[0].some(id => /predio-do/.test(id)));
  assert.deepEqual(receitaDo(catalogo.find(({ id }) => id === "predio-do-kage"), { scale:"aldeia" }).map(({ quantity }) => quantity), [45, 30, 20]);
  // Prioridade antiga de fase à frente continua aberta, pelo preço da vila.
  const sala = catalogo.find(({ id }) => id === "sala-dos-pergaminhos-proibidos"), vila = { scale:"povoado", prioridades:[sala.id] };
  assert.ok(nomes("povoado", [], vila.prioridades)[0].includes(sala.id));
  assert.equal(receitaDo(sala, vila)[0].quantity, 55);
  assert.equal(receitaDo(sala, { scale:"povoado" })[0].quantity, 340);
  assert.ok(!liberado(sala, { scale:"povoado" }));
});
test("no mapa: prédios por fase no editor e o Kage entra no lugar do Prédio do Líder", async () => {
  await gravar("map_locations/obra", { ...await ler("map_locations/vila"), name:"Vila do Kage", scale:"aldeia", scaleLocked:true, x:20 });
  await gravar("map_region_designs/obra", { locationId:"obra", pieces:[{ x:5, y:5, type:"v:predio-do-lider" }] });
  const { pagina, abrir } = await janela("chefe");
  await abrir("mapa.html");
  await pagina.locator('.map-marker[data-id="obra"]').waitFor({ state:"attached" });
  await pagina.evaluate(() => document.querySelector('.map-marker[data-id="obra"]').click());
  await pagina.locator("#region-editor").waitFor();
  await pagina.locator('#piece-palette [data-cat="predios"]').click();
  const grupos = await pagina.locator("#tile-variants .village-group").allTextContents();
  assert.equal(grupos.length, 8);
  assert.match(grupos[1], /Fase 2 · Povoado/);
  assert.match(grupos[7], /Melhorias/);
  await foto({ pagina }, "obras-4-editor");
  await pagina.locator('[data-tile-piece="v:predio-do-kage"]').click();
  await pagina.locator('#region-grid .region-tile[data-x="6"][data-y="6"]').dispatchEvent("pointerdown", { button:0, bubbles:true });
  await pagina.locator("#region-build-materials", { hasText:"1 obra(s) nova(s) no mapa: Prédio do Kage" }).waitFor({ state:"attached" });
  await foto({ pagina }, "obras-5-kage");
});
test("só o líder escolhe, no máximo 2 prioridades", async () => {
  const salvar = (uid, dados) => updateDoc(doc(comoConta(uid), "map_locations/vila"), dados);
  const ids = ["hospital-ninja", "pousada"];
  await assertFails(salvar(ninja, { prioridades:ids }));
  await assertFails(salvar(lider, { prioridades:[...ids, "oficina-de-ferreiro"] }));
  await assertFails(salvar(lider, { prioridades:[{ a:1 }] }));
  await assertFails(salvar(lider, { prioridades:ids, prioridadesFala:"x".repeat(241) }));
  await assertSucceeds(salvar(lider, { prioridades:[] }));
  await assertSucceeds(salvar(lider, { prioridades:ids, prioridadesFala:"Vamos!", prioridadesAutor:"lider" }));
  await assertSucceeds(salvar(lider, { prioridades:[], prioridadesFala:"" }));
});
test("na tela: líder escolhe, ninja doa para a prioridade com bônus e para outro prédio sem bônus", async () => {
  const l = await janela("lider");
  await l.abrir("estoques.html?vila=vila#guild-stock");
  await l.pagina.locator("#ap-vila-form").waitFor();
  const opcoes = await l.pagina.locator("#ap-prioridade-1 option").allTextContents();
  assert.ok(opcoes.includes("Arquivo da Vila") && opcoes.includes("Pousada") && opcoes.includes("Área de Treinamento Básica"));
  // De pé, de fase futura ou melhoria de fase futura não aparecem.
  for (const fora of ["Residência do Líder", "Sala do Conselho", "Hospital Ninja", "Sala do Conselho · nível 2"]) assert.ok(!opcoes.includes(fora), fora);
  await l.pagina.selectOption("#ap-prioridade-1", "loja-de-suprimentos");
  await l.pagina.selectOption("#ap-prioridade-2", "pousada");
  await l.pagina.fill("#ap-recado", "Primeiro a loja, depois a pousada.");
  await l.pagina.click("#ap-vila-form button");
  await l.pagina.locator(".obra-prioridade").nth(1).waitFor();
  assert.deepEqual((await ler("map_locations/vila")).prioridades, ["loja-de-suprimentos", "pousada"]);

  const n = await janela("ninja");
  await n.abrir("estoques.html?vila=vila#guild-stock");
  const loja = n.pagina.locator(".obra-prioridade[data-predio=loja-de-suprimentos]");
  await loja.waitFor();
  assert.match(await n.pagina.locator(".obra-evolucao").textContent(), /Povoado → Vilarejo.*66%|Povoado → Vilarejo.*2 pessoas de 2 clãs/s);
  assert.match(await n.pagina.locator(".obra-fala").textContent(), /Primeiro a loja.*lider/s);
  assert.equal(await n.pagina.locator("#ap-vila-form:visible").count(), 0);
  assert.match(await loja.locator("header strong").textContent(), /^9%$/);   // 10 de 55 + 30 + 20
  assert.equal(await loja.locator("button:enabled").count(), 1);
  await foto(n, "obras-1-lista");
  await loja.locator("button:enabled").click();
  assert.match(await n.pagina.locator("#doar-previa").textContent(), /\+44 AP/);   // 4 × (1 + 10)
  if (process.env.FOTOS) await n.pagina.screenshot({ path:`${process.env.FOTOS}/obras-2-doar.png` });
  await n.pagina.fill("#doar-quantidade", "3");
  await n.pagina.click("#doar-confirmar");
  await ate(async () => (await ler("guild_stock/vila/items/argila")).quantity === 13, "argila no estoque");
  assert.equal((await ler(`player_inventory/${ninja}/items/argila1`)).quantidade, 6);
  assert.equal((await ler(`ap_vilas/vila__${ninja}`)).pontos, 33);
  await n.pagina.locator("#ap-status", { hasText:"para Loja de Suprimentos: +33 AP" }).waitFor();

  await n.pagina.locator(".obra-outras").evaluate(caixa => { caixa.open = true; });
  await n.pagina.locator(".obra-outras [data-predio=arquivo-da-vila], .obra-outras [data-predio=central-de-missoes]").first().waitFor();
  await n.pagina.locator(".obra-outras [data-predio=central-de-missoes] button:enabled").click();
  assert.match(await n.pagina.locator("#doar-previa").textContent(), /\+1 AP/);
  await n.pagina.click("#doar-confirmar");
  await ate(async () => (await ler(`ap_vilas/vila__${ninja}`)).pontos === 34, "AP normal, sem bônus");
  const historico = await listar(`ap_vilas/vila__${ninja}/historico`);
  assert.deepEqual(historico.map(({ predio, obra, valor }) => [predio, obra, valor]).sort(), [["central-de-missoes", false, 1], ["loja-de-suprimentos", true, 33]]);
  // Acabaram as 4 da semana: ainda ajuda, sem AP. Item avulso continua funcionando.
  await n.pagina.locator("#ap-form").waitFor();
  await n.pagina.locator("#ap-semana", { hasText:": 0 de 4" }).waitFor();
  await n.pagina.click("#ap-doar");
  await ate(async () => (await ler("guild_stock/vila/items/argila")).quantity === 15, "depósito avulso");
  assert.equal((await ler(`ap_vilas/vila__${ninja}`)).pontos, 34);
  await n.pagina.locator("#ap-status", { hasText:"sem render AP" }).waitFor();
  await n.pagina.setViewportSize({ width:390, height:844 });
  await n.pagina.locator(".obra-fala").evaluate(caixa => caixa.scrollIntoView());
  assert.ok(await n.pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  if (process.env.FOTOS) await n.pagina.screenshot({ path:`${process.env.FOTOS}/obras-3-celular.png` });
});
test("bônus de prioridade falso é recusado", async () => {
  await gravar("map_locations/vila", { ...await ler("map_locations/vila"), prioridades:["pousada"] });
  const outro = await criarConta("outro");
  await gravar("map_locations/vila", { ...await ler("map_locations/vila"), members:[ninja, outro], memberNicks:["ninja", "outro"] });
  await gravar(`player_inventory/${outro}/items/argila2`, { nome:"Argila", catalogId:"argila", ranking:"E", type:"Material", quantidade:9 });
  const j = await janela("outro");
  await j.abrir("estoques.html?vila=vila#guild-stock");
  await j.pagina.locator("#obras .obra").first().waitFor();
  const doar = (predio, mentira) => j.pagina.evaluate(async ([predio, mentira, uid]) => {
    const { db } = await import("./oauth.js");
    const { depositar } = await import("./ap.js?v=ap7");
    const { runTransaction, doc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const item = { itemId:"argila", nome:"Argila", rank:"E" };
    // A página mentirosa acha que o prédio é prioridade.
    const enganar = t => !mentira ? t : new Proxy(t, { get:(alvo, nome) => nome === "get" ? async ref => { const snap = await alvo.get(ref);
      return ref.path === "map_locations/vila" ? { data:() => ({ ...snap.data(), prioridades:[predio] }), exists:() => true, ref } : snap; } : typeof alvo[nome] === "function" ? alvo[nome].bind(alvo) : alvo[nome] });
    try { return (await runTransaction(db, t => depositar(enganar(t), { vilaId:"vila", fichaId:uid, item, parte:{ bolsaId:"argila2" }, quantidade:1, predio:{ id:predio, nome:predio }, autor:uid }))).valor; }
    catch (error) { return error.code || error.message; }
  }, [predio, mentira, outro]);
  assert.equal(await doar("arquivo-da-vila", true), "permission-denied");
  assert.equal(await doar("arquivo-da-vila", false), 1);
  assert.equal(await doar("pousada", false), 11);
});
